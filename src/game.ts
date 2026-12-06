import type PhaserAPI from 'phaser';
declare const Phaser: typeof PhaserAPI;
const $=(id: string): HTMLElement => { const element=document.getElementById(id); if(!element) throw new Error('Missing element: '+id); return element; };
const W=1280,H=720;
const channels=[
 {name:'ARCHIVES 1998',clue:'Le même anniversaire a été enregistré deux fois.',color:0x70645a},
 {name:'BULLETIN NOCTURNE',clue:'Le présentateur annonce ton adresse sans la prononcer.',color:0x587c91},
 {name:'CAMÉRA 05',clue:'La porte du couloir donne sur ton salon.',color:0x486b74},
 {name:'FIN DE PROGRAMME',clue:'Ne réponds pas à la voix après 03:33.',color:0x77716b},
 {name:'SIGNAL INCONNU',clue:'Il faut couper le signal avant que la lumière s’éteigne.',color:0x823b35},
 {name:'SOUS-SOL',clue:'Le sous-sol ne figure sur aucun plan.',color:0x712c29}
];
const state={channel:0,clues:new Set<number>(),active:false,anomaly:null as number | null,reported:0,danger:0,ended:false,focus:0,sound:false};
const targets=['Fenêtre','Ventilateur','Salle de bain','Plante'];
let scene: Room | undefined;
let audio: AudioContext | undefined;
function message(s: string){$('message').textContent=s}
function status(){ $('status').textContent='CH '+String(state.channel+1).padStart(2,'0')+' · Indices '+state.clues.size+'/'+channels.length+' · Anomalies '+state.reported+'/3';}
function channel(step: number){if(!state.active||state.ended||!scene)return;state.channel=(state.channel+step+channels.length)%channels.length;scene.glitchUntil=scene.time.now+450;status();message('Canal : '+channels[state.channel].name);}
function observe(){if(!state.active||state.ended)return;state.clues.add(state.channel);status();message(channels[state.channel].clue);checkWin();}
function report(){if(!state.active||state.ended)return;if(state.anomaly===state.focus){state.reported++;state.anomaly=null;state.danger=Math.max(0,state.danger-1);message('Anomalie neutralisée.');status();checkWin();}else{message('Aucune anomalie confirmée ici.');}}
function checkWin(){if(state.clues.size===channels.length&&state.reported>=3){state.ended=true;message('03:34 AM — Le signal a été coupé. Tu as survécu. Recharge la page pour rejouer.');}}
function toggleSound(){state.sound=!state.sound;$('sound').textContent='Son : '+(state.sound?'oui':'non');if(!state.sound){audio?.suspend();return;}try{if(!audio){audio=new AudioContext();const hum=audio.createOscillator();const gain=audio.createGain();hum.type='sine';hum.frequency.value=55;gain.gain.value=.045;hum.connect(gain).connect(audio.destination);hum.start();}audio.resume();}catch{state.sound=false;$('sound').textContent='Son : non disponible';}}
function start(){if(!scene)return;state.active=true;$('intro').hidden=true;status();message('Observe chaque chaîne. Clique sur un objet suspect, puis Signaler.');scene.time.addEvent({delay:11000,loop:true,callback(){if(state.ended||!state.active)return;if(state.anomaly!==null){state.danger++;if(state.danger>=3){state.ended=true;message('Le signal t’a trouvé. Recharge la page pour rejouer.');return;}}state.anomaly=Phaser.Math.Between(0,3);message('Quelque chose a changé dans la pièce.');}});}
$('start').onclick=start;$('prev').onclick=()=>channel(-1);$('next').onclick=()=>channel(1);$('observe').onclick=observe;$('report').onclick=report;$('sound').onclick=toggleSound;
class Room extends Phaser.Scene{
 glitchUntil=0;
 look=0;
 rain: {x:number;y:number;v:number}[]=[];
 art=false;
 hasChannels=false;
 back!: PhaserAPI.GameObjects.Graphics;
 fx!: PhaserAPI.GameObjects.Graphics;
 caption!: PhaserAPI.GameObjects.Text;
 targetText!: PhaserAPI.GameObjects.Text;
 tv?: PhaserAPI.GameObjects.Image;
 constructor(){super('room');}
 preload(){this.load.image('room','assets/room.jpg');this.load.image('channels','assets/channels.jpg');}
 create(){scene=this;this.glitchUntil=0;this.look=0;this.rain=Array.from({length:140},()=>({x:Math.random()*350,y:Math.random()*470,v:180+Math.random()*280}));this.art=this.textures.exists('room');
 this.back=this.add.graphics();this.drawRoom();
 if(this.art){this.add.image(640,360,'room').setDisplaySize(W,H);}
 this.hasChannels=this.textures.exists('channels');
 if(this.hasChannels){const atlas=this.textures.get('channels');const crops: [number,number,number,number][]=[[13,10,139,91],[177,10,134,91],[339,10,126,91],[646,10,133,91],[494,10,127,91],[806,10,130,91]];crops.forEach((c,i)=>atlas.add('ch'+i,0,...c));this.tv=this.add.image(665,317,'channels','ch0').setDisplaySize(160,135).setVisible(false);}
 this.fx=this.add.graphics();this.caption=this.add.text(670,367,'',{fontFamily:'monospace',fontSize:'12px',color:'#d2e0df',align:'center'}).setOrigin(.5);
 this.targetText=this.add.text(20,680,'Observation : Fenêtre',{fontFamily:'monospace',fontSize:'14px',color:'#b6c8cd'});
 this.input.on('pointermove',(p: PhaserAPI.Input.Pointer)=>{this.look=Phaser.Math.Clamp((p.x-640)*.018,-12,12);});
 this.input.on('pointerdown',(p: PhaserAPI.Input.Pointer)=>{if(!state.active||state.ended)return;const x=p.worldX;if(x<365)state.focus=0;else if(x>1050)state.focus=2;else if(x>830)state.focus=1;else if(x<555)state.focus=3;else{observe();return;}this.targetText.setText('Observation : '+targets[state.focus]);message('Tu observes : '+targets[state.focus]);});
 this.input.keyboard?.on('keydown',(e: KeyboardEvent)=>{if(e.key==='ArrowRight')channel(1);if(e.key==='ArrowLeft')channel(-1);if(e.key.toLowerCase()==='e')observe();if(e.key.toLowerCase()==='r')report();if(['1','2','3','4'].includes(e.key)){state.focus=Number(e.key)-1;this.targetText.setText('Observation : '+targets[state.focus]);}});
 }
 drawRoom(){const g=this.back;g.clear();g.fillStyle(0x101418);g.fillRect(0,0,W,H);g.fillStyle(0x211a18);g.fillRect(0,550,W,170);g.fillStyle(0x253e4b);g.fillRect(0,20,350,450);g.lineStyle(12,0x0c1216);g.strokeRect(0,20,350,450);g.lineBetween(175,20,175,470);g.fillStyle(0x342820);g.fillRect(420,416,480,145);g.fillStyle(0x1c1b1a);g.fillRoundedRect(550,220,260,195,12);g.fillStyle(0x46575d);g.fillRoundedRect(565,235,190,155,10);g.lineStyle(3,0x858078);g.lineBetween(665,220,605,105);g.lineBetween(665,220,725,105);g.fillStyle(0x090b0c);g.fillRect(1065,86,175,470);g.fillStyle(0x3d3830);g.fillRect(1085,110,135,420);g.fillStyle(0x8b7860);g.fillRect(1100,150,100,7);g.fillStyle(0x171c1c);g.fillRect(1112,170,80,110);g.fillStyle(0x5b5e59);g.fillEllipse(1150,310,105,30);g.fillStyle(0x1c332b);for(let i=0;i<14;i++)g.fillEllipse(465+Math.sin(i*2)*55,220+i*11,55,24);g.fillStyle(0x65564a);g.fillRect(435,375,65,65);g.lineStyle(9,0x63605b);g.lineBetween(940,280,940,550);g.fillStyle(0x24292b);g.fillCircle(940,280,86);g.lineStyle(2,0x727371);g.strokeCircle(940,280,86);g.fillStyle(0x2e2422);g.fillRoundedRect(-25,550,1330,200,45);g.fillStyle(0x111519);g.fillEllipse(325,565,340,285);g.fillCircle(325,350,87);g.fillStyle(0x1f2428);g.fillEllipse(325,428,190,85);g.fillStyle(0x272a2d);g.fillRect(495,500,26,58);}
 update(t: number,dt: number){const g=this.fx;g.clear();const a=state.anomaly;const x=this.art?665:660,y=this.art?317:312,sw=this.art?160:190,sh=this.art?135:155;
 this.cameras.main.scrollX+=(this.look-this.cameras.main.scrollX)*.05;this.cameras.main.setZoom(1.025);
 const ch=channels[state.channel];const showChannel=state.active&&this.hasChannels;
 if(this.tv){this.tv.setVisible(showChannel);if(showChannel){this.tv.setFrame('ch'+state.channel).setPosition(x,y).setDisplaySize(sw,sh);this.tv.setAlpha(t<this.glitchUntil ? .45 : 1);}}
 if(!showChannel){g.fillStyle(state.active?ch.color:0x16191b,.98);g.fillRoundedRect(x-sw/2,y-sh/2,sw,sh,10);}
 if(state.active){if(!showChannel){g.fillStyle(0x101418,.75);if(state.channel===0||state.channel===1){g.fillCircle(x,y-25,22);g.fillEllipse(x,y+28,95,75);}else if(state.channel===2||state.channel===4){g.fillRect(x-10,y-30,20,85);g.fillCircle(x,y-42,13);g.lineStyle(2,0x97a3a6,.5);g.lineBetween(x-sw/2,y+sh/2,x,y-40);g.lineBetween(x+sw/2,y+sh/2,x,y-40);}else{g.lineStyle(3,0x252a29);g.strokeCircle(x,y,38);g.lineBetween(x-38,y,x+38,y);}}
 for(let i=0;i<sh;i+=4){g.fillStyle(0x040607,.20);g.fillRect(x-sw/2,y-sh/2+i,sw,1);}for(let i=0;i<45;i++){g.fillStyle(0xb4c9d1,Math.random()*.35);g.fillRect(x-sw/2+Math.random()*(sw-9),y-sh/2+Math.random()*sh,2+Math.random()*7,1);}
 if(t<this.glitchUntil){for(let i=0;i<18;i++){g.fillStyle(Math.random()*0xffffff,.4);g.fillRect(x-sw/2,y-sh/2+Math.random()*sh,sw,2+Math.random()*7);}}}
 this.caption.setPosition(x,y+sh/2-13).setText(state.active?ch.name:'');
 g.lineStyle(1,0xa8c9dc,.26);for(const d of this.rain){d.y+=d.v*dt/1000;if(d.y>440){d.y=0;d.x=Math.random()*350;}if(!this.art||d.x<170||d.y<245)g.lineBetween(d.x,d.y,d.x-4,d.y+15);}
 const fx=this.art?940:940,fy=this.art?279:280;g.fillStyle(0xb8b3aa,.12);for(let i=0;i<3;i++){let r=(a===1?0:t*.014)+i*Math.PI*2/3;g.fillTriangle(fx,fy,fx+Math.cos(r)*78,fy+Math.sin(r)*78,fx+Math.cos(r+.7)*62,fy+Math.sin(r+.7)*62);}
 if(a===1){g.fillStyle(0x050708,.28);g.fillCircle(fx,fy,82);}
 if(a===2||Math.random()<.018){g.fillStyle(0x030405,a===2?.8:.45);g.fillRect(1070,105,170,405);}
 if(a===0){g.fillStyle(0x05070a,.8);g.fillCircle(230,190,22);g.fillEllipse(230,270,60,125);}
 if(a===3){g.fillStyle(0x040706,.7);g.fillEllipse(480+Math.sin(t*.004)*20,290,95,175);}
 if(state.ended&&state.danger>=3){g.fillStyle(0x140000,.6);g.fillRect(0,0,W,H);}
 }
}
if(typeof Phaser !== 'undefined'){new Phaser.Game({type:Phaser.AUTO,parent:'game',width:W,height:H,backgroundColor:'#08090b',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:Room});}else{$('game').innerHTML='<div id="error">Phaser n’a pas pu être chargé. Vérifie la connexion et recharge.</div>';}
