export type RoomId = 'living' | 'bathroom';
export type Target = 'window' | 'fan' | 'plant' | 'mirror' | 'doorway' | 'sink';
export type Outcome = 'playing' | 'escaped' | 'lost' | 'confession' | 'denial' | 'signal';
export const CHANNELS = [
 {title:'ARCHIVES 1998', story:'31 octobre 1998. La famille Lavoie fête un anniversaire. La cassette porte ton nom, mais tu ne te souviens pas de cette soirée.'},
 {title:'BULLETIN NOCTURNE', story:'Le bulletin du 1er novembre annonce la disparition des Lavoie. Leur dernier appel provenait du salon, à 03:33.'},
 {title:'CAMÉRA 05', story:'Une caméra enregistre la maison vide. Dans le miroir, une personne apparaît alors que personne ne se trouve dans la pièce.'},
 {title:'FIN DE PROGRAMME', story:'Un technicien a isolé six fréquences. Son avertissement : ne jamais laisser le signal sans surveillance.'},
 {title:'SIGNAL INCONNU', story:'Une voix répète que le signal ne traverse pas les murs. Il emprunte les reflets. Une note est cachée près du lavabo.'},
 {title:'SOUS-SOL', story:'La dernière bande date de demain. Tu y entends ta propre voix : « La télévision ne doit pas rester allumée à 03:34. »'}
] as const;
export const LABELS: Record<Target,string>={window:'Fenêtre',fan:'Ventilateur',plant:'Plante',mirror:'Miroir',doorway:'Porte de la salle de bain',sink:'Lavabo'};
export interface Anomaly { target:Target; since:number }
const TARGETS:Target[]=['window','fan','plant','mirror','doorway'];
export class Session {
 room:RoomId='living'; channel=0; readonly clues=new Set<number>(); note=false;
 anomaly:Anomaly|null=null; reports=0; danger=0; outcome:Outcome='playing'; active=false;
 focus:Target|null=null; nextAnomaly=0; private switchedWhileAway=false;
 constructor(private readonly random:()=>number=Math.random){}
 start(now:number){if(this.active)return;this.active=true;this.nextAnomaly=now+22000;}
 changeChannel(delta:number){if(!this.active||this.outcome!=='playing'||this.room!=='living')return false;this.channel=(this.channel+delta+CHANNELS.length)%CHANNELS.length;return true;}
 move(room:RoomId){if(!this.active||this.outcome!=='playing'||room===this.room)return false;this.room=room;this.focus=null;return true;}
 observe(){if(!this.active||this.outcome!=='playing')return '';if(this.room==='living'){this.clues.add(this.channel);return CHANNELS[this.channel].story;}if(this.focus==='sink'){this.note=true;return 'Note du technicien : après six bandes et trois anomalies confirmées, coupe le signal depuis le salon.';}return this.focus==='mirror'?'Le reflet est trop sombre. Il semble en retard sur tes mouvements.':'Le robinet goutte. Une note dépasse près du lavabo.';}
 select(target:Target){const available=this.room==='bathroom'?['mirror','doorway','sink']:['window','fan','plant','mirror','doorway'];if(this.active&&this.outcome==='playing'&&available.includes(target))this.focus=target;}
 report(now:number){if(!this.active||this.outcome!=='playing')return false;const a=this.anomaly;if(!a||a.target!==this.focus)return false;if(this.room==='bathroom'&&a.target!=='mirror'&&a.target!=='doorway')return false;this.anomaly=null;this.reports++;this.danger=Math.max(0,this.danger-1);this.nextAnomaly=now+18000+this.random()*18000;return true;}
 tick(now:number){if(!this.active||this.outcome!=='playing')return '';if(now<this.nextAnomaly)return '';this.nextAnomaly=now+23000+this.random()*14000;if(this.anomaly){this.danger++;if(this.danger>=3){this.outcome='lost';return 'Le signal a traversé le miroir.';}return 'Le bruit électrique devient plus fort.';}const target=TARGETS[Math.min(TARGETS.length-1,Math.floor(this.random()*TARGETS.length))];this.anomaly={target,since:now};if(this.room==='bathroom'&&!this.switchedWhileAway){this.channel=(this.channel+1)%CHANNELS.length;this.switchedWhileAway=true;return 'Tu entends la télévision changer de chaîne dans le salon.';}return 'Quelque chose a changé.';}
 get canEscape(){return this.clues.size===CHANNELS.length&&this.note&&this.reports>=3;}
 escape(){if(!this.active||this.outcome!=='playing'||this.room!=='living'||!this.canEscape)return false;this.outcome='escaped';return true;}
}
