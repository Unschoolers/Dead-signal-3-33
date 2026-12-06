import type {Band,Evidence,Ending} from '../domain/investigation.js';
export function element(id:string):HTMLElement {const e=document.getElementById(id);if(!e)throw new Error('Missing DOM element: '+id);return e;}
type Entry={title:string;text:string;texture?:string;location?:string};
export class Interface {
 private readonly dialog=element('reader') as HTMLDialogElement;
 private previous?:HTMLElement;private returnToJournal?:()=>void;
 get open(){return this.dialog.open;}
 constructor(private readonly onClose:()=>void){element('close-reader').onclick=()=>this.close();this.dialog.addEventListener('close',()=>{this.returnToJournal=undefined;this.previous?.focus();this.onClose();});}
 private show(title:string,kicker:string){
  element('reader-title').textContent=title;element('reader-kicker').textContent=kicker;element('reader-body').replaceChildren();
  if(!this.dialog.open){this.previous=document.activeElement as HTMLElement;this.dialog.showModal();}
 }
 close(){if(this.dialog.open)this.dialog.close();}
 private appendEntry(entry:Entry){
  const body=element('reader-body'),article=document.createElement('article');article.className='document';
  if(entry.texture){const img=document.createElement('img');img.src=entry.texture;img.alt='Pièce à conviction';img.className='evidence-art';article.append(img);}
  if(entry.location){const meta=document.createElement('small');meta.textContent=entry.location;article.append(meta);}
  const text=document.createElement('p');text.className='transcript';text.textContent=entry.text;article.append(text);body.append(article);
 }
 band(band:Band){this.show(band.title,'BANDE '+String(band.id).padStart(2,'0')+' / TRANSCRIPTION');this.appendEntry(band);this.appendBack();}
 evidence(item:Evidence){this.show(item.title,'PIÈCE À CONVICTION / TRANSCRIPTION');this.appendEntry(item);this.appendBack();}
 private appendBack(){if(!this.returnToJournal)return;const button=document.createElement('button');button.textContent='← Carnet';button.onclick=()=>this.returnToJournal?.();element('reader-body').append(button);}
 journal(bands:Band[],items:Evidence[],hints:Evidence[]){
  this.show('Ce qui reste','CARNET D’ENQUÊTE');
  const body=element('reader-body'),summary=document.createElement('p');summary.textContent=bands.length+'/6 bandes · '+items.length+'/12 pièces. Les faits et le signal ne racontent pas toujours la même histoire.';body.append(summary);
  for(const item of [...bands,...items]){const button=document.createElement('button');button.className='journal-entry';button.textContent=item.title+'  ›';button.onclick=()=>{this.returnToJournal=()=>this.journal(bands,items,hints);if('room'in item)this.evidence(item);else this.band(item);};body.append(button);}
  const hint=document.createElement('p');hint.className='journal-summary';hint.textContent=hints.length?'À examiner ici : '+hints.map(x=>x.location).join(' · '):'Aucun autre indice accessible ici pour le moment.';body.append(hint);
 }
 endings(endings:Ending[],select:(ending:Ending)=>void){
  this.show('03:33:59','LA DERNIÈRE DÉCISION');
  const body=element('reader-body'),p=document.createElement('p');p.textContent='Gabriel tient la télécommande. Que doit-il faire de ce qu’il a découvert?';body.append(p);
  const captions={confession:'Conserver les preuves. Reconnaître ce qui est arrivé.',denial:'Éteindre le poste. Ne plus en parler.',signal:'Laisser la voix continuer.'};
  for(const e of endings){const button=document.createElement('button');button.className='ending-choice';button.textContent=e.title+' — '+captions[e.id];button.onclick=()=>select(e);body.append(button);}
 }
 ending(e:Ending){this.show(e.title,'03:34 / FIN');this.appendEntry(e);const button=document.createElement('button');button.textContent='Revenir à 03:33';button.onclick=()=>location.reload();element('reader-body').append(button);}
}
