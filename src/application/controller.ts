import {Session,CHANNELS,LABELS,type RoomId,type Target} from '../domain/session.js';
export function element(id:string):HTMLElement{const e=document.getElementById(id);if(!e)throw new Error('Missing DOM element: '+id);return e;}
export interface ViewPort {canTransition():boolean; transition(room:RoomId):void; glitch():void; setAudioEnabled(enabled:boolean):void}
export class GameController {
 readonly session=new Session(); private soundEnabled=false; private view?:ViewPort;
 bind(view:ViewPort){this.view=view;this.sync();}
 message(text:string){element('message').textContent=text;}
 start(now:number){this.session.start(now);element('intro').hidden=true;this.message('La première bande t’attend. Examine le salon.');this.sync();}
 channel(delta:number){if(this.session.changeChannel(delta)){this.view?.glitch();this.message(CHANNELS[this.session.channel].title);this.sync();}}
 move(){if(!this.view?.canTransition())return;const room=this.session.room==='living'?'bathroom':'living';if(this.session.move(room)){this.view?.transition(room);this.message(room==='bathroom'?'L’eau goutte. La télévision continue derrière toi.':'Le salon semble différent.');this.sync();}}
 select(target:Target){this.session.select(target);this.message('Observation : '+LABELS[target]);}
 observe(){const text=this.session.observe();if(text)this.message(text);this.sync();}
 report(now:number){if(this.session.outcome!=='playing'||!this.session.active)return;this.message(this.session.report(now)?'Anomalie confirmée. Le signal faiblit.':'Aucune anomalie confirmée à cet endroit.');this.sync();}
 tick(now:number){const text=this.session.tick(now);if(text){this.message(text);this.sync();}}
 escape(){if(!this.session.active||this.session.outcome!=='playing')return;if(this.session.escape()){this.message('03:34 — Le signal est coupé. Tu as survécu.');this.sync();}else this.message('Il manque des bandes, la note du lavabo ou des anomalies confirmées.');}
 sound(){this.soundEnabled=!this.soundEnabled;this.view?.setAudioEnabled(this.soundEnabled);element('sound').textContent='Son : '+(this.soundEnabled?'oui':'non');}
 sync(){const s=this.session;const living=s.room==='living';const playing=s.active&&s.outcome==='playing';element('status').textContent='CH '+String(s.channel+1).padStart(2,'0')+' · Bandes '+s.clues.size+'/6 · Anomalies '+s.reports+' · Note '+(s.note?'✓':'—');element('move').textContent=living?'Salle de bain':'Retour au salon';element('escape').hidden=!living||!s.canEscape;for(const id of ['prev','next','observe','report','move','escape']){(element(id) as HTMLButtonElement).disabled=!playing||(!living&&(id==='prev'||id==='next'));}element('restart').hidden=s.outcome==='playing';}
}
