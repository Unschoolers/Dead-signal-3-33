import {Session,LABELS,type RoomId,type Target} from '../domain/session.js';
import {Investigation,type Catalog} from '../domain/investigation.js';
import {Interface,element} from '../presentation/interface.js';
export {element};
export interface ViewPort {canTransition():boolean;transition(room:RoomId):void;glitch():void;setAudioEnabled(enabled:boolean):void}
export class GameController {
 readonly session=new Session();private soundEnabled=false;private view?:ViewPort;private investigation?:Investigation;
 private clock=0;private lastFrame:number|undefined;private readonly ui=new Interface(()=>this.sync());
 bind(view:ViewPort,catalog:Catalog){this.view=view;this.investigation=new Investigation(catalog);this.sync();}
 get modalOpen(){return this.ui.open;}
 message(text:string){element('message').textContent=text;}
 start(_now:number){if(!this.investigation)return;this.session.start(this.clock);element('intro').hidden=true;this.message('Une cassette tourne dans le magnétoscope.');this.sync();}
 channel(delta:number){if(this.modalOpen)return;if(this.session.changeChannel(delta)){this.view?.glitch();this.message(this.investigation?.catalog.channels[this.session.channel].title??'');this.sync();}}
 move(){if(this.modalOpen||!this.view?.canTransition())return;const room=this.session.room==='living'?'bathroom':'living';if(this.session.move(room)){this.view.transition(room);this.message(room==='bathroom'?'L’eau goutte. La télévision continue derrière toi.':'Le salon semble différent.');this.sync();}}
 select(target:Target){if(this.modalOpen||this.session.outcome!=='playing'||!this.session.active)return;this.session.select(target);this.message('Tu observes : '+LABELS[target]);this.sync();}
 inspect(id:string){if(this.modalOpen||!this.session.active||this.session.outcome!=='playing')return;const result=this.investigation?.discover(id,this.session.room);if(result?.kind==='found'){this.ui.evidence(result.item);this.sync();}else if(result?.kind==='locked'){this.message('Il manque quelque chose pour examiner cet objet.');}}
 observe(){if(this.modalOpen||!this.session.active||this.session.outcome!=='playing')return;if(this.session.room==='living'){const band=this.investigation?.catalog.channels[this.session.channel];this.session.observe();if(band)this.ui.band(band);}else if(this.session.focus==='sink')this.inspect('letter');else this.message(this.session.observe());this.sync();}
 report(_now:number){if(this.modalOpen||this.session.outcome!=='playing'||!this.session.active)return;this.message(this.session.report(this.clock)?'Le signal faiblit.':'Rien d’anormal ici.');this.sync();}
 tick(now:number){const delta=this.lastFrame===undefined?0:Math.min(100,Math.max(0,now-this.lastFrame));this.lastFrame=now;if(this.modalOpen||!this.view?.canTransition()||document.hidden)return;this.clock+=delta;const text=this.session.tick(this.clock);if(text){this.message(text);this.sync();}}
 anomalyAge(){return this.clock-(this.session.anomaly?.since??this.clock);}
 escape(){if(this.modalOpen)return;const inv=this.investigation;if(!inv)return;const endings=inv.availableEndings(this.session);if(!endings.length){this.message('Écoute les six bandes et confirme trois anomalies.');return;}this.ui.endings(endings,e=>{const result=inv.finish(e.id,this.session);if(result){this.ui.ending(result);this.sync();}});}
 journal(){const inv=this.investigation;if(!inv||this.modalOpen||!this.session.active)return;this.ui.journal(inv.catalog.channels.filter((_,i)=>this.session.clues.has(i)),inv.catalog.evidence.filter(e=>inv.found.has(e.id)),inv.catalog.evidence.filter(e=>e.room===this.session.room&&!inv.found.has(e.id)&&e.requires.every(k=>inv.found.has(k))));}
 sound(){this.soundEnabled=!this.soundEnabled;this.view?.setAudioEnabled(this.soundEnabled);element('sound').textContent=this.soundEnabled?'Son actif':'Son coupé';element('sound').setAttribute('aria-pressed',String(this.soundEnabled));}
 sync(){const s=this.session,living=s.room==='living',playing=s.active&&s.outcome==='playing';element('status').textContent=living?'CH '+String(s.channel+1).padStart(2,'0'):'HORS SIGNAL';element('room-name').textContent=living?'Salon':'Salle de bain';element('progress').textContent=s.clues.size+'/6 bandes · '+(this.investigation?.found.size??0)+'/12 indices';element('move').textContent=living?'Salle de bain →':'← Salon';element('escape').hidden=!this.investigation?.availableEndings(s).length;for(const id of ['prev','next','observe','report','move','escape','journal']){(element(id) as HTMLButtonElement).disabled=!playing||(!living&&(id==='prev'||id==='next'))||(id==='report'&&!s.focus);}element('restart').hidden=s.outcome==='playing';element('hud').dataset.danger=String(s.danger);element('focus-label').textContent=s.focus?LABELS[s.focus]:'Aucune cible';element('remote').hidden=!living;}
}
