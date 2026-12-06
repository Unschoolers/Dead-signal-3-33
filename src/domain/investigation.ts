import type {RoomId,Session} from './session.js';
export interface Band {id:number;title:string;text:string}
export interface Evidence {id:string;title:string;room:RoomId;location:string;texture:string;text:string;requires:string[]}
export type EndingId='confession'|'denial'|'signal';
export interface Ending {id:EndingId;title:string;text:string;requires?:string[]}
export interface Catalog {schemaVersion:number;channels:Band[];evidence:Evidence[];endings:Ending[]}
export type Discovery={kind:'found';item:Evidence}|{kind:'locked'}|{kind:'unavailable'};
export class Investigation {
 readonly found=new Set<string>();
 constructor(readonly catalog:Catalog){}
 discover(id:string,room:RoomId):Discovery{
  const item=this.catalog.evidence.find(e=>e.id===id);
  if(!item||item.room!==room)return {kind:'unavailable'};
  if(!item.requires.every(key=>this.found.has(key)))return {kind:'locked'};
  this.found.add(id);return {kind:'found',item};
 }
 availableEndings(session:Session):Ending[]{
  if(!session.active||session.outcome!=='playing'||session.room!=='living'||session.clues.size!==this.catalog.channels.length||session.reports<3)return [];
  return this.catalog.endings.filter(e=>(e.requires??[]).every(key=>this.found.has(key)));
 }
 finish(id:EndingId,session:Session):Ending|undefined{
  const ending=this.availableEndings(session).find(e=>e.id===id);
  if(ending)session.outcome=id;
  return ending;
 }
}
