// First playable blockout: compact post-Soviet town layout with streets, courtyards, park and industrial edge.
// Buildings are solid; doors are explicit interaction points. Decorative clutter is also pathfinding-blocking.
export const buildings=[
{id:"apt1",x:440,y:300,w:300,h:150,kind:"apartment",name:"ЖИЛОЙ ДОМ №12",door:{x:590,y:454}},
{id:"apt2",x:880,y:260,w:250,h:170,kind:"apartment",name:"ЖИЛОЙ ДОМ №14",door:{x:1005,y:434}},
{id:"shop",x:1390,y:330,w:190,h:130,kind:"shop",name:"ПРОДУКТОВЫЙ",door:{x:1485,y:464}},
{id:"school",x:1910,y:260,w:360,h:220,kind:"school",name:"ШКОЛА",door:{x:2090,y:484}},
{id:"house1",x:380,y:930,w:190,h:140,kind:"house",name:"ЧАСТНЫЙ ДОМ",door:{x:475,y:1074}},
{id:"clinic",x:800,y:900,w:250,h:160,kind:"clinic",name:"МЕДПУНКТ",door:{x:925,y:1064}},
{id:"garage",x:1290,y:920,w:240,h:150,kind:"garage",name:"ГАРАЖНЫЙ БОКС",door:{x:1410,y:1074}},
{id:"factory",x:1850,y:890,w:470,h:260,kind:"factory",name:"ПРОМЗОНА · ЦЕХ",door:{x:2085,y:1154}},
{id:"house2",x:470,y:1510,w:220,h:150,kind:"house",name:"ДОМ У ЛЕСА",door:{x:580,y:1664}},
{id:"warehouse",x:1080,y:1510,w:350,h:190,kind:"warehouse",name:"СКЛАД",door:{x:1255,y:1704}}
];
export const blockers=[
{x:0,y:0,w:2800,h:18,type:"edge"},{x:0,y:2082,w:2800,h:18,type:"edge"},{x:0,y:0,w:18,h:2100,type:"edge"},{x:2782,y:0,w:18,h:2100,type:"edge"},
// Fences and walls around yards
{x:300,y:250,w:8,h:620,type:"fence"},{x:300,y:250,w:820,h:8,type:"fence"},{x:1120,y:250,w:8,h:180,type:"fence"},
{x:340,y:1160,w:8,h:420,type:"fence"},{x:340,y:1580,w:480,h:8,type:"fence"},{x:820,y:1160,w:8,h:220,type:"fence"},
// Park trees
...Array.from({length:42},(_,i)=>({x:1540+(i%7)*54+(i%2)*13,y:670+Math.floor(i/7)*58,w:27+(i%3)*5,h:27+(i%3)*5,type:"tree"})),
// scattered roadside trees
...[ [210,180],[300,980],[700,190],[1180,180],[1650,190],[1770,580],[2380,600],[2470,730],[2400,1390],[1720,1770],[900,1850],[240,1780],[760,1770],[1510,1840] ].map(([x,y])=>({x,y,w:34,h:34,type:"tree"})),
// wrecks and rubble
{x:760,y:570,w:76,h:36,type:"car"},{x:1190,y:610,w:78,h:36,type:"car"},{x:1650,y:520,w:78,h:38,type:"car"},{x:1010,y:1300,w:80,h:38,type:"car"},{x:1700,y:1450,w:80,h:40,type:"car"},
{x:720,y:820,w:48,h:40,type:"rubble"},{x:1160,y:1120,w:60,h:45,type:"rubble"},{x:1590,y:1250,w:55,h:44,type:"rubble"},{x:2350,y:1220,w:70,h:55,type:"rubble"},
// debris and utility objects
{x:820,y:510,w:32,h:24,type:"debris"},{x:1740,y:350,w:38,h:25,type:"debris"},{x:960,y:1450,w:34,h:24,type:"debris"},{x:1510,y:1780,w:36,h:26,type:"debris"}
];
export const roads=[
{x:80,y:650,w:2600,h:130},{x:80,y:1180,w:2600,h:125},{x:760,y:100,w:125,h:1900},{x:1190,y:100,w:120,h:1900},{x:1650,y:100,w:125,h:1900},{x:2320,y:100,w:130,h:1900}
];
export const openDoors=()=>buildings.map(b=>({building:b.id,...b.door}));
export function buildingAtDoor(x,y){return buildings.find(b=>Math.hypot(x-b.door.x,y-b.door.y)<38)||null;}
export function blocked(x,y){return blockers.some(o=>x>o.x-10&&x<o.x+o.w+10&&y>o.y-10&&y<o.y+o.h+10)||buildings.some(b=>x>b.x-8&&x<b.x+b.w+8&&y>b.y-8&&y<b.y+b.h+8);}
