import type PhaserAPI from 'phaser';
import { GameController,element,type ViewPort } from '../application/controller.js';
import type {RoomId,Target} from '../domain/session.js';
import type {Catalog} from '../domain/investigation.js';
import {DepthRig} from './depth-rig.js';
import {PROPS} from './placements.js';
import {CinematicEffects} from './rendering/cinematic-effects.js';
declare const Phaser: typeof PhaserAPI;
const W=1672,H=941;
type Image=PhaserAPI.GameObjects.Image;
type Point=[number,number];
interface Layout {canvas:{width:number;height:number};crt:{center:Point;width:number;height:number};fan:{center:Point;rotorDiameter:number;grilleTopLeft:Point;grilleSize:Point};window:{bounds:[number,number,number,number]};spriteAnchors:Record<string,Point>}
const files:Record<string,string>={
 bathBackground:'bathroom/background.jpg',tub:'bathroom/sprites/bathtub-curtain.png',sink:'bathroom/sprites/sink.png',
 room:'room.jpg',rotor:'sprites/fan-rotor.png',grille:'sprites/fan-grille.png',
 wraith:'sprites/wraith.png',crawler:'sprites/crawler.png',face:'sprites/window-face.png',
 branches:'sprites/branches.png',hand:'sprites/handprint.png',
 windowMask:'masks/window.png',crtMask:'masks/crt.png',
 dark:'fx/bathroom-dark.png',spill:'fx/lightning-spill.png',bolt:'fx/lightning-bolt.png',
 bokeh:'fx/bokeh.png',vignette:'fx/vignette.png',wet:'fx/wet-glass.png',scan:'fx/scanlines.png'
};
export class RoomScene extends Phaser.Scene implements ViewPort {
 private layout!:Layout;private background!:Image;private fan!:Image;private grille!:Image;private screen!:Image;
 private windowFace!:Image;private shadow!:Image;private glass!:Image;private bolt!:Image;private spill!:Image;private bathroomDark!:Image;
 private ghost!:Image;private print!:Image;private plant!:Image;private bath!:Image;private bathGhost!:Image;private bathPrint!:Image;private bathTub!:Image;private bathSink!:Image;private foreground!:Image;private table!:Image;private bathDoor!:Image;private bathCabinet!:Image;private press?:{x:number;y:number};
 private readonly cinematic=new CinematicEffects();private depth!:DepthRig;private propImages:{id:string;room:RoomId;sprite:Image}[]=[];
 private vignette!:Image;private bokeh!:Image;private rain!:PhaserAPI.GameObjects.Graphics;
 private staticFx!:PhaserAPI.GameObjects.Graphics;private scanlines!:PhaserAPI.GameObjects.TileSprite;
 private livingLayers:PhaserAPI.GameObjects.GameObject[]=[];private bathLayers:PhaserAPI.GameObjects.GameObject[]=[];
 private rainDrops:{x:number;y:number;v:number}[]=[];private windowPixels!:Uint8ClampedArray;
 private glitchUntil=0;private nextFlash=9000;private flashStart=-10000;private transitionUntil=0;
 private audio?:AudioContext;private master?:GainNode;private motor?:OscillatorNode;private noise?:AudioBufferSourceNode;
 constructor(private readonly controller:GameController){super('room');}
 preload(){CinematicEffects.preload(this);this.load.json('layout','assets/scene-layout.json');this.load.json('catalog','assets/lore/evidence.json');for(const [key,path] of Object.entries(files))this.load.image(key,'assets/'+path);for(let i=1;i<=6;i++)this.load.image('channel'+i,'assets/channels/ch0'+i+'.jpg');const names:Record<string,string>={'photo-emilie':'polaroid-emilie','photo-lake':'polaroid-lake','photo-family':'polaroid-family',news:'newspaper',tape:'cassette',mirror:'cracked-glass'};for(const p of PROPS)this.load.image('prop-'+p.id,'assets/lore/sprites/'+(names[p.id]??p.id)+'.png');}
 private image(key:string,x= W/2,y=H/2,w=W,h=H){return this.add.image(x,y,key).setDisplaySize(w,h);}
 private source(key:string):CanvasImageSource{return this.textures.get(key).getSourceImage() as unknown as CanvasImageSource;}
 private canvas(w:number,h:number){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
 private context(c:HTMLCanvasElement){const ctx=c.getContext('2d');if(!ctx)throw new Error('Canvas unavailable');return ctx;}
 private masked(key:string,source:string,mask:string,x:number,y:number,w:number,h:number,rotate=0){
  const c=this.canvas(w,h),ctx=this.context(c);ctx.translate(w/2,h/2);ctx.rotate(rotate);ctx.drawImage(this.source(source),-w/2,-h/2,w,h);ctx.setTransform(1,0,0,1,0,0);
  ctx.globalCompositeOperation='destination-in';ctx.drawImage(this.source(mask),x,y,w,h,0,0,w,h);this.textures.addCanvas(key,c);
 }
 private prepareTextures(){
  const mask=this.canvas(W,H),ctx=this.context(mask);ctx.drawImage(this.source('windowMask'),0,0);this.windowPixels=ctx.getImageData(0,0,W,H).data;
  for(let i=1;i<=6;i++)this.masked('crt'+i,'channel'+i,'crtMask',727,340,249,198);
  this.masked('windowFace','face','windowMask',105,95,250,260);
  this.masked('windowBranches','branches','windowMask',92,0,279,410);
  this.masked('windowGlass','wet','windowMask',92,0,279,611);
  this.masked('windowBolt','bolt','windowMask',92,0,279,610);
  const plant=this.canvas(228,255),pp=this.context(plant);pp.drawImage(this.source('room'),480,277,228,255,0,0,228,255);this.textures.addCanvas('plantCrop',plant);
 }
 create(){
  this.layout=this.cache.json.get('layout') as Layout;if(this.layout.canvas.width!==W||this.layout.canvas.height!==H)throw new Error('Unsupported room asset coordinates');this.prepareTextures();this.depth=new DepthRig(this);this.depth.prepare();
  this.background=this.image('livingPlate');this.background.setTint(0x777d87);
  const f=this.layout.fan;this.fan=this.image('rotor',...f.center,f.rotorDiameter,f.rotorDiameter).setAlpha(.52);
  this.grille=this.image('grille',f.grilleTopLeft[0]+f.grilleSize[0]/2,f.grilleTopLeft[1]+f.grilleSize[1]/2,...f.grilleSize).setTint(0x8b8a86);
  this.screen=this.image('crt1',851.5,439,249,198).setVisible(false);
  this.scanlines=this.add.tileSprite(851.5,439,232,186,'scan').setAlpha(.20).setVisible(false);
  this.glass=this.image('windowGlass',231.5,305.5,279,611).setAlpha(.26);
  this.shadow=this.image('windowBranches',231.5,205,279,410).setTint(0x151d29).setAlpha(.38);
  this.windowFace=this.image('windowFace',230,225,250,260).setAlpha(0);
  this.bolt=this.image('windowBolt',231.5,305,279,610).setAlpha(0);
  this.spill=this.image('spill').setAlpha(0);
  this.bathroomDark=this.image('dark').setAlpha(.58);
  this.ghost=this.image('wraith',1481,684,115,320).setOrigin(.5,1).setAlpha(0);
  this.print=this.image('hand',1542,309,74,99).setAlpha(0);
  this.plant=this.image('plantCrop',594,404.5,228,255).setAlpha(0).setTint(0x393b3a);
  this.rain=this.add.graphics();
  this.staticFx=this.add.graphics();
  this.table=this.depth.track(this.image('livingTable'),.58).setTint(0x777d87).setDepth(2);this.foreground=this.depth.track(this.image('livingForeground'),1.55).setTint(0x777d87).setDepth(4);
  this.livingLayers=[this.background,this.fan,this.grille,this.screen,this.scanlines,this.glass,this.shadow,this.windowFace,this.bolt,this.spill,this.bathroomDark,this.ghost,this.print,this.plant,this.rain,this.staticFx,this.table,this.foreground];
  this.bath=this.image('bathPlate').setTint(0x98918a);
  this.bathTub=this.depth.track(this.image('tub',560,460,550,750),.85).setTint(0x98918a);
  this.bathSink=this.depth.track(this.image('sink',1072.5,640,295,420),.65).setTint(0x98918a);
  this.bathGhost=this.depth.track(this.image('wraith',668,846,205,610),.85).setOrigin(.5,1).setAlpha(0);
  this.bathPrint=this.image('hand',1100,290,120,155).setAlpha(0);
  this.bathDoor=this.depth.track(this.image('bathDoor'),1.5).setTint(0x98918a).setDepth(4);
  this.bathCabinet=this.depth.track(this.image('bathCabinet'),1.4).setTint(0x98918a).setDepth(4);
  this.bathLayers=[this.bath,this.bathTub,this.bathSink,this.bathGhost,this.bathPrint,this.bathDoor,this.bathCabinet];
  this.makeProps();for(const o of this.bathLayers)(o as Image).setVisible(false);
  this.bokeh=this.depth.track(this.image('bokeh'),1.9).setAlpha(.28).setDepth(6);this.vignette=this.image('vignette').setAlpha(.65).setDepth(7);
  this.rainDrops=Array.from({length:110},()=>({x:92+Math.random()*279,y:Math.random()*611,v:210+Math.random()*300}));
  this.input.on('pointermove',(p:PhaserAPI.Input.Pointer)=>{if(this.controller.modalOpen)return;this.depth.aim((p.x-W/2)/(W/2),(p.y-H/2)/(H/2));});

  this.input.on('pointerdown',(p:PhaserAPI.Input.Pointer)=>{this.press={x:p.x,y:p.y};});
  this.input.on('pointerup',(p:PhaserAPI.Input.Pointer)=>{const press=this.press;this.press=undefined;if(!press||Math.hypot(p.x-press.x,p.y-press.y)>24||this.time.now<this.transitionUntil||this.controller.modalOpen)return;const s=this.controller.session;if(!s.active||s.outcome!=='playing')return;const x=p.worldX,y=p.worldY;const hit=this.propImages.filter(q=>q.room===s.room&&q.sprite.visible&&Math.abs(q.sprite.x-x)<=Math.max(q.sprite.displayWidth/2,33)&&Math.abs(q.sprite.y-y)<=Math.max(q.sprite.displayHeight/2,33)).sort((a,b)=>Math.hypot(a.sprite.x-x,a.sprite.y-y)-Math.hypot(b.sprite.x-x,b.sprite.y-y))[0];if(hit){this.controller.inspect(hit.id);return;}if(s.room==='bathroom'){this.controller.select(x<850||x>1220?'doorway':y<420?'mirror':'sink');return;}if(x>1380){this.controller.select(y<390?'mirror':'doorway');return;}if(x>1080&&x<1380){this.controller.select('fan');return;}if(x>475&&x<710){this.controller.select('plant');return;}if(x<390){this.controller.select('window');return;}if(x>710&&x<1050&&y<570)this.controller.observe();});
  this.input.keyboard?.on('keydown',(e:KeyboardEvent)=>{const k=e.key.toLowerCase();if(k==='arrowright')this.controller.channel(1);if(k==='arrowleft')this.controller.channel(-1);if(k==='e')this.controller.observe();if(k==='r')this.controller.report(this.time.now);if(k==='b'&&!e.repeat)this.controller.move();if(k==='q')this.controller.escape();if(k==='j')this.controller.journal();});
  this.cinematic.attach(this,this.screen,this.fan);this.controller.bind(this,this.cache.json.get('catalog') as Catalog);element('start').onclick=()=>this.controller.start(this.time.now);
  element('prev').onclick=()=>this.controller.channel(-1);element('next').onclick=()=>this.controller.channel(1);element('observe').onclick=()=>this.controller.observe();element('report').onclick=()=>this.controller.report(this.time.now);element('move').onclick=()=>this.controller.move();element('sound').onclick=()=>this.controller.sound();element('escape').onclick=()=>this.controller.escape();element('restart').onclick=()=>location.reload();element('journal').onclick=()=>this.controller.journal();
 }
 private makeProps(){for(const p of PROPS){const key='prop-'+p.id;const source=this.textures.get(key).getSourceImage() as {width:number;height:number};const sprite=this.depth.track(this.image(key,p.x,p.y,p.width,p.width*source.height/source.width),p.depth).setAngle(p.angle??0).setTint(0x9b9287);sprite.setDepth(p.depth>0?3:1);if(p.id==='envelope')sprite.setDepth(5);this.propImages.push({id:p.id,room:p.room,sprite});(p.room==='living'?this.livingLayers:this.bathLayers).push(sprite);}}
 canTransition(){return this.time.now>=this.transitionUntil;}
 transition(room:RoomId){if(!this.canTransition())return;this.transitionUntil=this.time.now+700;this.cameras.main.fadeOut(300,0,0,0);this.time.delayedCall(320,()=>{const living=room==='living';for(const o of this.livingLayers)(o as Image).setVisible(living);for(const o of this.bathLayers)(o as Image).setVisible(!living);this.cameras.main.fadeIn(380,0,0,0);});}
 glitch(){this.glitchUntil=this.time.now+400;}
 setAudioEnabled(enabled:boolean){try{if(!enabled&&!this.audio)return;if(!this.audio){const a=new AudioContext();this.audio=a;this.master=a.createGain();this.master.gain.value=.14;this.master.connect(a.destination);const b=a.createBuffer(1,a.sampleRate*3,a.sampleRate);const data=b.getChannelData(0);let last=0;for(let i=0;i<data.length;i++){last=(last+Math.random()*.16-.08)/1.025;data[i]=last*2;}this.noise=a.createBufferSource();this.noise.buffer=b;this.noise.loop=true;const low=a.createBiquadFilter();low.type='lowpass';low.frequency.value=1300;this.noise.connect(low).connect(this.master);this.noise.start();this.motor=a.createOscillator();this.motor.type='sine';this.motor.frequency.value=56;const gain=a.createGain();gain.gain.value=.18;this.motor.connect(gain).connect(this.master);this.motor.start();}if(enabled)void this.audio.resume();else void this.audio.suspend();}catch{this.controller.message(this.controller.t('audioError'));}}
 private inWindow(x:number,y:number){return x>=0&&x<W&&y>=0&&y<H&&this.windowPixels[(Math.floor(y)*W+Math.floor(x))*4+3]>128;}
 private animateRain(dt:number){this.rain.clear();this.rain.lineStyle(1,0xb5cfe5,.24);for(const d of this.rainDrops){d.y+=d.v*dt/1000;if(d.y>611){d.y=0;d.x=92+Math.random()*279;}if(this.inWindow(d.x,d.y)&&this.inWindow(d.x-3,d.y+13))this.rain.lineBetween(d.x,d.y,d.x-3,d.y+13);}}
 private thunder(){if(!this.audio||this.audio.state!=='running'||!this.master)return;const a=this.audio,b=a.createBuffer(1,a.sampleRate*2,a.sampleRate),v=b.getChannelData(0);let last=0;for(let i=0;i<v.length;i++){last=(last+(Math.random()-.5)*.2)/1.04;v[i]=last*Math.exp(-i/a.sampleRate*1.7);}const src=a.createBufferSource();src.buffer=b;const gain=a.createGain();gain.gain.value=.7;src.connect(gain).connect(this.master);src.start();}
 private animateLiving(t:number,dt:number,target:Target|null,age:number){
  const s=this.controller.session;const flash=t-this.flashStart;const intensity=(this.controller.reducedFlashes?.18:1)*(flash>=0&&flash<500?Math.max(0,1-flash/500)*(flash<65||flash>150&&flash<210?1:.28):0);
  const tint=intensity>.4?0xd0dceb:0x777d87;this.background.setTint(tint);this.table.setTint(tint);this.foreground.setTint(tint);this.spill.setAlpha(intensity*.75);this.bolt.setAlpha(intensity);
  this.fan.rotation+=target==='fan'?0:dt*.012;this.fan.setAlpha(target==='fan'?.85:this.cinematic.enabled?.72:.34);this.shadow.setAlpha(.29+Math.sin(t*.0012)*.15);
  this.windowFace.setAlpha(target==='window'?Math.max(.13,intensity*.9):0);
  this.bathroomDark.setAlpha(target==='doorway'?.78:.40+Math.max(0,Math.sin(t*.006))*.12+(this.controller.reducedFlashes?0:Math.sin(t*.0027)>.98?.34:0));
  this.ghost.setAlpha(target==='doorway'?.42+intensity*.4:0);this.print.setAlpha(target==='mirror'?Math.min(.8,age/4000):0);this.plant.setAlpha(target==='plant'?.82:0);
  const screenKey='crt'+(s.channel+1);if(this.screen.texture.key!==screenKey)this.screen.setTexture(screenKey);this.screen.setVisible(s.active&&s.outcome==='playing').setAlpha(t<this.glitchUntil?.42:.95);this.scanlines.setVisible(this.screen.visible&&!this.cinematic.enabled);this.scanlines.tilePositionY=t*.02;
  this.staticFx.clear();if(!this.cinematic.enabled&&t<this.glitchUntil&&this.screen.visible){for(let i=0;i<12;i++){this.staticFx.fillStyle(0xb5cbd3,Math.random()*.45);this.staticFx.fillRect(742,350+Math.random()*171,219,2+Math.random()*4);}}
  this.animateRain(dt);
 }
 update(t:number,dt:number){const s=this.controller.session;this.controller.tick(t);this.depth.update(dt);this.cameras.main.setZoom(1.05);if(t>=this.nextFlash){this.flashStart=t;this.nextFlash=t+9000+Math.random()*18000;this.time.delayedCall(700+Math.random()*1100,()=>this.thunder());}
  const target=s.anomaly?.target??null,age=this.controller.anomalyAge();if(s.room==='living'&&t>=this.transitionUntil){this.animateLiving(t,dt,target,age);}else if(s.room==='bathroom'&&t>=this.transitionUntil){const bathTint=target==='doorway'?0x494b4b:0x98918a;this.bath.setTint(bathTint);this.bathTub.setTint(bathTint);this.bathSink.setTint(bathTint);this.bathDoor.setTint(bathTint);this.bathCabinet.setTint(bathTint);this.bathGhost.setAlpha(target==='doorway'?.65:0);this.bathPrint.setAlpha(target==='mirror'?Math.min(.9,age/3500):0);}
  const flashAge=t-this.flashStart;const flash=(this.controller.reducedFlashes?.18:1)*Math.max(0,1-Math.max(0,flashAge)/500);
  const camera=this.cameras.main;this.cinematic.update({time:t/1000,room:s.room,target,focus:s.focus,flash,signal:s.active&&s.outcome==='playing'&&s.room==='living',glitch:Math.max(0,Math.min(1,(this.glitchUntil-t)/400)),reduced:this.controller.reducedFlashes,scroll:[camera.scrollX/W,camera.scrollY/H],zoom:camera.zoom},dt);
  this.vignette.setAlpha((this.cinematic.enabled?.28:.65)+Math.min(.22,s.danger*.07));this.bokeh.setAlpha(this.cinematic.enabled?(s.room==='living'?.10:.06):(s.room==='living'?.32:.15));
 }
}
