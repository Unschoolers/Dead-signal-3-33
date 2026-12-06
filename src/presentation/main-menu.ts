import {readPreferences,savePreferences,translate,type Key,type Language} from '../i18n/localization.js';
export class MainMenu{
 readonly preferences=readPreferences();
 private ready=false;
 private readonly options=document.getElementById('options-panel') as HTMLElement;
 private readonly actions=document.getElementById('menu-actions') as HTMLElement;
 constructor(private readonly changed:()=>void){
  const language=document.getElementById('language') as HTMLSelectElement;
  const sound=document.getElementById('ambient') as HTMLInputElement;
  const flashes=document.getElementById('reduced-flashes') as HTMLInputElement;
  language.value=this.preferences.language;sound.checked=this.preferences.sound;flashes.checked=this.preferences.reducedFlashes;
  language.onchange=()=>{this.preferences.language=language.value as Language;this.update();};
  sound.onchange=()=>{this.preferences.sound=sound.checked;this.update();};
  flashes.onchange=()=>{this.preferences.reducedFlashes=flashes.checked;this.update();};
  document.getElementById('options')!.onclick=()=>this.showOptions(true);
  document.getElementById('options-back')!.onclick=()=>this.showOptions(false);
  this.render();
 }
 private showOptions(open:boolean){this.options.hidden=!open;this.actions.hidden=open;document.getElementById(open?'language':'options')?.focus();}
 private update(){savePreferences(this.preferences);this.render();this.changed();}
 t(key:Key){return translate(key,this.preferences.language);}
 render(){
  document.documentElement.lang=this.preferences.language;
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach(node=>{node.textContent=this.t(node.dataset.i18n as Key);});
  document.querySelectorAll<HTMLElement>('[data-i18n-label]').forEach(node=>node.setAttribute('aria-label',this.t(node.dataset.i18nLabel as Key)));
  const start=document.getElementById('start') as HTMLButtonElement;start.disabled=!this.ready;start.textContent=this.t(this.ready?'play':'loading');
 }
 setReady(){this.ready=true;this.render();}
 toggleSound(){this.preferences.sound=!this.preferences.sound;(document.getElementById('ambient') as HTMLInputElement).checked=this.preferences.sound;savePreferences(this.preferences);}
}
