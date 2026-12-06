import type PhaserAPI from 'phaser';
import {focusPoint,smoothFocus,type FrameEffects,type Vec2} from './frame-effects.js';
declare const Phaser:typeof PhaserAPI;
type Camera=PhaserAPI.Cameras.Scene2D.Camera;
type Manager=PhaserAPI.Renderer.WebGL.RenderNodes.RenderNodeManager;
type Context=PhaserAPI.Renderer.WebGL.DrawingContext;
type Controller=PhaserAPI.Filters.Controller;
const names={camera:'DSCamera',crt:'DSCRT',fan:'DSFan'} as const;
const shaderKeys={camera:'ds-camera',crt:'ds-crt',fan:'ds-fan'} as const;
class CameraEffect extends Phaser.Filters.Controller{
 frame?:FrameEffects;focus:Vec2=[.51,.47];
 constructor(camera:Camera){super(camera,names.camera);}
}
class CRTEffect extends Phaser.Filters.Controller{
 time=0;glitch=0;
 constructor(camera:Camera){super(camera,names.crt);}
}
class FanEffect extends Phaser.Filters.Controller{
 running=1;
 constructor(camera:Camera){super(camera,names.fan);}
}
class CameraNode extends Phaser.Renderer.WebGL.RenderNodes.BaseFilterShader{
 constructor(manager:Manager){super(names.camera,manager,shaderKeys.camera);}
 setupUniforms(controller:Controller,context:Context){
  const c=controller as CameraEffect,f=c.frame;if(!f)return;
  const p=this.programManager;
  p.setUniform('uResolution',[context.width,context.height]);p.setUniform('uTime',f.time);
  p.setUniform('uBath',Number(f.room==='bathroom'));p.setUniform('uFlash',f.flash);
  p.setUniform('uSignal',Number(f.signal));p.setUniform('uMirror',Number(f.target==='mirror'));
  p.setUniform('uThreat',Number(f.target==='doorway'));p.setUniform('uReduced',Number(f.reduced));
  p.setUniform('uFocus',c.focus);p.setUniform('uOrigin',f.scroll);p.setUniform('uZoom',f.zoom);
 }
}
class CRTNode extends Phaser.Renderer.WebGL.RenderNodes.BaseFilterShader{
 constructor(manager:Manager){super(names.crt,manager,shaderKeys.crt);}
 setupUniforms(controller:Controller,context:Context){const c=controller as CRTEffect,p=this.programManager;p.setUniform('uTime',c.time);p.setUniform('uGlitch',c.glitch);p.setUniform('uResolution',[context.width,context.height]);}
}
class FanNode extends Phaser.Renderer.WebGL.RenderNodes.BaseFilterShader{
 constructor(manager:Manager){super(names.fan,manager,shaderKeys.fan);}
 setupUniforms(controller:Controller,_context:Context){this.programManager.setUniform('uRunning',(controller as FanEffect).running);}
}
export class CinematicEffects{
 private camera?:CameraEffect;private crt?:CRTEffect;private fan?:FanEffect;
 private readonly debug=new URLSearchParams(location.search).has('renderDebug');
 private frames=0;private elapsed=0;
 get enabled(){return !!this.camera;}
 static preload(scene:PhaserAPI.Scene){for(const key of Object.values(shaderKeys))scene.load.glsl(key,'shaders/'+key+'.frag');}
 attach(scene:PhaserAPI.Scene,screen:PhaserAPI.GameObjects.Image,rotor:PhaserAPI.GameObjects.Image){
  if(scene.renderer.type!==Phaser.WEBGL)return;
  const renderer=scene.renderer as PhaserAPI.Renderer.WebGL.WebGLRenderer;
  const manager=renderer.renderNodes;
  if(!manager.hasNode(names.camera))manager.addNodeConstructor(names.camera,CameraNode);
  if(!manager.hasNode(names.crt))manager.addNodeConstructor(names.crt,CRTNode);
  if(!manager.hasNode(names.fan))manager.addNodeConstructor(names.fan,FanNode);
  this.camera=new CameraEffect(scene.cameras.main);this.camera.frame={time:0,room:'living',target:null,focus:null,flash:0,signal:false,glitch:0,reduced:false,scroll:[0,0],zoom:1};
  scene.cameras.main.filters.external.add(this.camera);
  screen.enableFilters();if(screen.filters){this.crt=new CRTEffect(screen.filterCamera);screen.filters.internal.add(this.crt);}
  rotor.enableFilters();if(rotor.filters){this.fan=new FanEffect(rotor.filterCamera);rotor.filters.internal.add(this.fan);}
 }
 update(frame:FrameEffects,dt:number){
  if(this.camera){this.camera.frame=frame;this.camera.focus=smoothFocus(this.camera.focus,focusPoint(frame.room,frame.focus),dt);}
  if(this.crt){this.crt.time=frame.time;this.crt.glitch=frame.glitch;}
  if(this.fan)this.fan.running=frame.target==='fan'?0:1;
  if(this.debug){this.frames++;this.elapsed+=dt;if(this.elapsed>=1000){const el=document.getElementById('render-debug');if(el){el.hidden=false;el.textContent=Math.round(this.frames*1000/this.elapsed)+' FPS · '+(this.enabled?'GPU cinematic':'Canvas fallback');}this.frames=0;this.elapsed=0;}}
 }
}
