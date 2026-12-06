import {Session,type RoomId,type Target} from '../domain/session.js';
import {Investigation,type Catalog} from '../domain/investigation.js';
import {Interface,element} from '../presentation/interface.js';
import {MainMenu} from '../presentation/main-menu.js';
import {domainMessage,type Key} from '../i18n/localization.js';
import {localizedCatalog} from '../i18n/lore.js';
export {element};
export interface ViewPort {canTransition():boolean;transition(room:RoomId):void;glitch():void;setAudioEnabled(enabled:boolean):void}
export class GameController {
 readonly session=new Session();private catalog?:Catalog;private view?:ViewPort;private investigation?:Investigation;
 private clock=0;private lastFrame:number|undefined;private readonly menu=new MainMenu(()=>this.refreshLanguage());
 private readonly ui=new Interface(()=>this.sync(),key=>this.t(key));
 t(key:Key){return this.menu.t(key);}
 get reducedFlashes(){return this.menu.preferences.reducedFlashes;}
 private refreshLanguage(){if(this.catalog&&!this.session.active){this.investigation=new Investigation(localizedCatalog(this.catalog,this.menu.preferences.language));}this.sync();}
 bind(view:ViewPort,catalog:Catalog){this.view=view;this.catalog=catalog;this.refreshLanguage();this.menu.setReady();}
 get modalOpen(){return this.ui.open;}
 message(text:string){element('message').textContent=text;}
 start(_now:number){if(!this.investigation)return;this.session.start(this.clock);this.view?.setAudioEnabled(this.menu.preferences.sound);element('intro').hidden=true;this.message(this.t('startMessage'));this.sync();}
 channel(delta:number){if(this.modalOpen)return;if(this.session.changeChannel(delta)){this.view?.glitch();this.message(this.investigation?.catalog.channels[this.session.channel].title??'');this.sync();}}
 move(){if(this.modalOpen||!this.view?.canTransition())return;const room=this.session.room==='living'?'bathroom':'living';if(this.session.move(room)){this.view.transition(room);this.message(room==='bathroom'?this.t('bathMessage'):this.t('livingMessage'));this.sync();}}
 select(target:Target){if(this.modalOpen||this.session.outcome!=='playing'||!this.session.active)return;this.session.select(target);this.message(this.t('observing')+this.t(target));this.sync();}
 inspect(id:string){if(this.modalOpen||!this.session.active||this.session.outcome!=='playing')return;const result=this.investigation?.discover(id,this.session.room);if(result?.kind==='found'){this.ui.evidence(result.item);this.sync();}else if(result?.kind==='locked'){this.message(this.t('locked'));}}
 observe(){if(this.modalOpen||!this.session.active||this.session.outcome!=='playing')return;if(this.session.room==='living'){const band=this.investigation?.catalog.channels[this.session.channel];this.session.observe();if(band)this.ui.band(band);}else if(this.session.focus==='sink')this.inspect('letter');else this.message(domainMessage(this.session.observe(),this.menu.preferences.language));this.sync();}
 report(_now:number){if(this.modalOpen||this.session.outcome!=='playing'||!this.session.active)return;this.message(this.session.report(this.clock)?this.t('weak'):this.t('normal'));this.sync();}
 tick(now:number){const delta=this.lastFrame===undefined?0:Math.min(100,Math.max(0,now-this.lastFrame));this.lastFrame=now;if(this.modalOpen||!this.view?.canTransition()||document.hidden)return;this.clock+=delta;const text=this.session.tick(this.clock);if(text){this.message(domainMessage(text,this.menu.preferences.language));this.sync();}}
 anomalyAge(){return this.clock-(this.session.anomaly?.since??this.clock);}
 escape(){if(this.modalOpen)return;const inv=this.investigation;if(!inv)return;const endings=inv.availableEndings(this.session);if(!endings.length){this.message(this.t('need'));return;}this.ui.endings(endings,e=>{const result=inv.finish(e.id,this.session);if(result){this.ui.ending(result);this.sync();}});}
 journal(){const inv=this.investigation;if(!inv||this.modalOpen||!this.session.active)return;this.ui.journal(inv.catalog.channels.filter((_,i)=>this.session.clues.has(i)),inv.catalog.evidence.filter(e=>inv.found.has(e.id)),inv.catalog.evidence.filter(e=>e.room===this.session.room&&!inv.found.has(e.id)&&e.requires.every(k=>inv.found.has(k))));}
 sound(){this.menu.toggleSound();this.view?.setAudioEnabled(this.menu.preferences.sound);this.sync();}
 sync(){const s=this.session,living=s.room==='living',playing=s.active&&s.outcome==='playing';element('status').textContent=living?'CH '+String(s.channel+1).padStart(2,'0'):this.t('offline');element('room-name').textContent=living?this.t('living'):this.t('bathroom');element('progress').textContent=s.clues.size+'/6 '+this.t('bands')+' · '+(this.investigation?.found.size??0)+'/12 '+this.t('clues');element('move').textContent=living?this.t('moveBath'):this.t('moveLiving');element('escape').hidden=!this.investigation?.availableEndings(s).length;for(const id of ['prev','next','observe','report','move','escape','journal']){(element(id) as HTMLButtonElement).disabled=!playing||(!living&&(id==='prev'||id==='next'))||(id==='report'&&!s.focus);}element('restart').hidden=s.outcome==='playing';element('hud').dataset.danger=String(s.danger);element('focus-label').textContent=s.focus?this.t(s.focus):this.t('none');element('remote').hidden=!living;element('sound').textContent=this.t(this.menu.preferences.sound?'soundOn':'soundOff');element('sound').setAttribute('aria-pressed',String(this.menu.preferences.sound));(element('journal') as HTMLButtonElement).disabled=!s.active;}
}
