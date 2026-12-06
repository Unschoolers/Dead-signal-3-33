import type {RoomId} from '../domain/session.js';
export interface Placement {id:string;room:RoomId;x:number;y:number;width:number;angle?:number;depth:number}
export const PROPS:readonly Placement[]=[
 {id:'photo-emilie',room:'living',x:1070,y:286,width:47,angle:-6,depth:0},
 {id:'photo-lake',room:'living',x:1090,y:555,width:45,angle:8,depth:0},
 {id:'photo-family',room:'living',x:1020,y:557,width:48,angle:-6,depth:0},
 {id:'news',room:'living',x:1035,y:751,width:105,angle:-8,depth:.58},
 {id:'key',room:'living',x:645,y:551,width:48,angle:22,depth:0},
 {id:'tape',room:'living',x:830,y:602,width:86,depth:0},
 {id:'journal',room:'living',x:825,y:744,width:114,angle:5,depth:.58},
 {id:'phone',room:'living',x:943,y:766,width:55,angle:-12,depth:.58},
 {id:'drawing',room:'bathroom',x:873,y:360,width:65,angle:4,depth:0},
 {id:'letter',room:'bathroom',x:1180,y:507,width:74,angle:-8,depth:.65},
 {id:'mirror',room:'bathroom',x:1122,y:382,width:54,depth:0},
 {id:'envelope',room:'bathroom',x:205,y:690,width:86,angle:8,depth:.8}
];
