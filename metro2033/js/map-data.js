import {WORLD,STATION} from "./config.js";
// Авторская схема тестового участка: ВДНХ и четыре уходящих от неё тоннельных направления.
// Все координаты относятся к единому непрерывному пространству мира.
export const rooms=[
 {x:940,y:690,w:520,h:420,type:"station",name:"ВДНХ"},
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
 {x:1032,y:768,w:34,h:34,type:"pillar"},{x:1132,y:768,w:34,h:34,type:"pillar"},
 {x:1348,y:768,w:34,h:34,type:"pillar"},{x:1378,y:768,w:34,h:34,type:"pillar"},
 {x:1032,y:988,w:34,h:34,type:"pillar"},{x:1132,y:988,w:34,h:34,type:"pillar"},
 {x:1348,y:988,w:34,h:34,type:"pillar"},{x:1378,y:988,w:34,h:34,type:"pillar"},
 {x:1090,y:810,w:35,h:35,type:"crate"},{x:1275,y:980,w:42,h:30,type:"debris"},
 {x:790,y:545,w:42,h:25,type:"crate"},{x:1560,y:595,w:48,h:30,type:"debris"},
 {x:820,y:1190,w:62,h:25,type:"debris"},{x:1550,y:1190,w:42,h:32,type:"crate"},
 {x:1180,y:330,w:45,h:25,type:"crate"},{x:1170,y:1450,w:58,h:28,type:"debris"},
 {x:570,y:878,w:50,h:42,type:"wagon"},{x:1770,y:878,w:60,h:40,type:"wagon"},
 {x:1168,y:620,w:64,h:34,type:"wagon"},{x:1168,y:1150,w:64,h:34,type:"wagon"},
 {x:1000,y:790,w:78,h:42,type:"stall"},{x:1320,y:790,w:76,h:42,type:"stall"},
 {x:1000,y:965,w:74,h:42,type:"bunks"},{x:1320,y:965,w:76,h:42,type:"bunks"},
 {x:1150,y:820,w:66,h:38,type:"table"},{x:1215,y:960,w:64,h:38,type:"table"},
 {x:1145,y:900,w:28,h:28,type:"fire"},{x:1270,y:870,w:30,h:30,type:"barrel"}
];
export const exploredStart={x:STATION.x,y:STATION.y,r:245};
export function isInsideWorld(x,y){return x>=0&&y>=0&&x<WORLD.width&&y<WORLD.height;}
