import type {RoomId,Target} from '../../domain/session.js';
export type Vec2=[number,number];
export interface FrameEffects {time:number;room:RoomId;target:Target|null;focus:Target|null;flash:number;signal:boolean;glitch:number;reduced:boolean;scroll:Vec2;zoom:number}
export const focusPoints:Record<Target,Vec2>={window:[.14,.32],fan:[.73,.42],plant:[.35,.44],mirror:[.92,.31],doorway:[.89,.48],sink:[.65,.68]};
export function focusPoint(room:RoomId,focus:Target|null):Vec2{
 if(room==='bathroom'){if(focus==='mirror')return [.66,.31];if(focus==='doorway')return [.90,.52];return [.65,.65];}
 return focus?focusPoints[focus]:[.51,.47];
}
export function smoothFocus(current:Vec2,target:Vec2,dt:number):Vec2{const k=1-Math.exp(-Math.max(0,dt)/240);return [current[0]+(target[0]-current[0])*k,current[1]+(target[1]-current[1])*k];}
