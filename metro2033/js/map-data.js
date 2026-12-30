import {WORLD} from "./config.js";
// VDNKh passenger hall and a separate inhabited technical wing.
export const rooms=[
 {x:520,y:200,w:1360,h:1400,type:"station",name:"ВДНХ"},
 // Large technical rooms branching from the broad service passage.
 {x:70,y:430,w:360,h:300,type:"service",name:"АРСЕНАЛ И СНАРЯЖЕНИЕ",roomKind:"armory"},
 {x:70,y:1080,w:300,h:390,type:"service",name:"ЖИЛОЙ БЛОК",roomKind:"barracks"},
 {x:390,y:1080,w:110,h:220,type:"service",name:"МЕДПУНКТ",roomKind:"medical"},
 {x:390,y:1320,w:110,h:150,type:"service",name:"СКЛАД",roomKind:"storage"},
 {x:70,y:150,y:150,w:360,h:230,type:"service",name:"МАСТЕРСКАЯ",roomKind:"workshop"}
];
export const corridors=[
 // Track tunnels continue at both ends of the two station tracks.
 {x:820,y:0,w:176,h:200,axis:"v"},
 {x:1404,y:0,w:176,h:200,axis:"v"},
 {x:820,y:1600,w:176,h:200,axis:"v"},
 {x:1404,y:1600,w:176,h:200,axis:"v"},
 // Wide, inhabited technical corridor entering from the west side of the hall.
 {x:70,y:760,w:450,h:280,axis:"h",type:"service"},
 // Wide door openings from the passage into each large room.
 {x:220,y:730,w:90,h:30,axis:"v"},
 {x:220,y:1040,w:90,h:40,axis:"v"},
 {x:390,y:1040,w:80,h:40,axis:"v"}
];
export const obstacles=[
 // Perfectly aligned paired columns on the central island platform.
 ...[360,580,800,1020,1240,1460].flatMap(y=>[
  {x:1056,y,w:38,h:38,type:"pillar"},
  {x:1306,y,w:38,h:38,type:"pillar"}
 ]),
 // A lived-in service passage: tents, supply tables, crates, lamps and a guarded checkpoint.
 {x:105,y:800,w:96,h:150,type:"tent"},
 {x:225,y:805,w:104,h:146,type:"tent"},
 {x:360,y:800,w:112,h:56,type:"table"},
 {x:360,y:890,w:48,h:48,type:"crate"},
 {x:430,y:965,w:30,h:30,type:"barrel"},
 // Armory: racks, lockers and equipment crates.
 {x:95,y:470,w:270,h:28,type:"shelf"},
 {x:95,y:675,w:270,h:28,type:"shelf"},
 {x:105,y:530,w:54,h:54,type:"crate"},
 {x:180,y:560,w:54,h:54,type:"crate"},
 {x:285,y:540,w:105,h:42,type:"table"},
 // Living block: bed rows and a communal table.
 {x:95,y:1110,w:118,h:48,type:"bunks"},
 {x:235,y:1110,w:118,h:48,type:"bunks"},
 {x:95,y:1200,w:118,h:48,type:"bunks"},
 {x:235,y:1200,w:118,h:48,type:"bunks"},
 {x:155,y:1330,w:150,h:48,type:"table"},
 // Medical and storage rooms.
 {x:405,y:1100,w:78,h:34,type:"table"},
 {x:405,y:1150,w:78,h:90,type:"bunks"},
 {x:405,y:1340,w:78,h:44,type:"crate"},
 {x:405,y:1400,w:78,h:44,type:"crate"},
 // Workshop.
 {x:95,y:180,w:280,h:32,type:"shelf"},
 {x:115,y:260,w:115,h:48,type:"table"},
 {x:260,y:260,w:125,h:48,type:"table"},
 {x:340,y:320,w:48,h:42,type:"crate"}
];
export function isInsideWorld(x,y){return x>=0&&y>=0&&x<WORLD.width&&y<WORLD.height;}
