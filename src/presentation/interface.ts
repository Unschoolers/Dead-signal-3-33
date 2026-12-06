import type {Key} from '../i18n/localization.js';
import type {Band,Evidence,Ending} from '../domain/investigation.js';
export function element(id:string):HTMLElement {const e=document.getElementById(id);if(!e)throw new Error('Missing DOM element: '+id);return e;}
type Entry={title:string;text:string;texture?:string;location?:string};
export class Interface {
 private readonly dialog=element('reader') as HTMLDialogElement;
 private previous?:HTMLElement;private returnToJournal?:()=>void;
 get open(){return this.dialog.open;}
 constructor(private readonly onClose:()=>void,private readonly t:(key:Key)=>string){element('close-reader').onclick=()=>this.close();this.dialog.addEventListener('close',()=>{this.returnToJournal=undefined;this.previous?.focus();this.onClose();});}
 private show(title:string,kicker:string){
  element('reader-title').textContent=title;element('reader-kicker').textContent=kicker;element('reader-body').replaceChildren();
  if(!this.dialog.open){this.previous=document.activeElement as HTMLElement;this.dialog.showModal();}
 }
 close(){if(this.dialog.open)this.dialog.close();}
 private appendEntry(entry:Entry){
  const body=element('reader-body'),article=document.createElement('article');article.className='document';
  if(entry.texture){const img=document.createElement('img');img.src=entry.texture;img.alt=this.t('evidenceAlt');img.className='evidence-art';article.append(img);}
  if(entry.location){const meta=document.createElement('small');meta.textContent=entry.location;article.append(meta);}
  const text=document.createElement('p');text.className='transcript';text.textContent=entry.text;article.append(text);body.append(article);
 }
 band(band:Band){this.show(band.title,this.t('tape')+' '+String(band.id).padStart(2,'0')+' / '+this.t('transcript'));this.appendEntry(band);this.appendBack();}
 evidence(item:Evidence){this.show(item.title,this.t('evidence')+' / '+this.t('transcript'));this.appendEntry(item);this.appendBack();}
 private appendBack(){if(!this.returnToJournal)return;const button=document.createElement('button');button.textContent='← '+this.t('journal');button.onclick=()=>this.returnToJournal?.();element('reader-body').append(button);}
 journal(bands:Band[],items:Evidence[],hints:Evidence[]){
  this.show(this.t('journalTitle'),this.t('investigation'));
  const body=element('reader-body'),summary=document.createElement('p');summary.textContent=bands.length+'/6 '+this.t('bands')+' · '+items.length+'/12 '+this.t('pieces')+'. '+this.t('mismatch');body.append(summary);
  for(const item of [...bands,...items]){const button=document.createElement('button');button.className='journal-entry';button.textContent=item.title+'  ›';button.onclick=()=>{this.returnToJournal=()=>this.journal(bands,items,hints);if('room'in item)this.evidence(item);else this.band(item);};body.append(button);}
  const hint=document.createElement('p');hint.className='journal-summary';hint.textContent=hints.length?this.t('examine')+hints.map(x=>x.location).join(' · '):this.t('noClues');body.append(hint);
 }
 endings(endings:Ending[],select:(ending:Ending)=>void){
  this.show('03:33:59',this.t('finalDecision'));
  const body=element('reader-body'),p=document.createElement('p');p.textContent=this.t('finalPrompt');body.append(p);
  const captions={confession:this.t('confession'),denial:this.t('denial'),signal:this.t('signal')};
  for(const e of endings){const button=document.createElement('button');button.className='ending-choice';button.textContent=e.title+' — '+captions[e.id];button.onclick=()=>select(e);body.append(button);}
 }
 ending(e:Ending){this.show(e.title,'03:34 / '+this.t('end'));this.appendEntry(e);const button=document.createElement('button');button.textContent=this.t('returnTime');button.onclick=()=>location.reload();element('reader-body').append(button);}
}
