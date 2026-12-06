import type PhaserAPI from 'phaser';
type Image=PhaserAPI.GameObjects.Image;
type Point=[number,number];
const W=1672,H=941;
// Polygon coordinates are authored at half resolution and converted to native pixels.
const sofa:Point[]=[[0,402],[9,383],[24,371],[52,354],[80,339],[111,329],[121,321],[113,305],[104,285],[99,258],[103,235],[115,214],[133,196],[155,184],[178,178],[202,182],[219,191],[235,206],[244,224],[247,248],[241,270],[239,295],[225,322],[238,329],[265,337],[291,349],[307,360],[318,353],[324,342],[328,331],[337,326],[348,328],[360,342],[368,351],[371,371],[382,391],[410,398],[450,397],[500,395],[560,391],[620,392],[670,396],[710,400],[736,412],[751,432],[765,470],[0,471]];
const table:Point[]=[[335,357],[610,357],[627,370],[638,393],[345,401]];
const bathCabinet:Point[]=[[0,164],[22,174],[51,178],[78,183],[100,196],[113,209],[108,230],[94,248],[101,267],[117,289],[131,306],[153,326],[158,348],[155,471],[0,471]];
const doorway:Point[]=[[740,0],[836,0],[836,471],[753,471],[746,411],[741,352],[737,285],[738,175]];
interface Plane {sprite:Image;x:number;y:number;factor:number;vertical:number}
export class DepthRig {
 private readonly planes:Plane[]=[];private px=0;private py=0;private tx=0;private ty=0;private elapsed=0;
 private readonly reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
 constructor(private readonly scene:PhaserAPI.Scene){}
 track(sprite:Image,factor:number,vertical=factor){this.planes.push({sprite,x:sprite.x,y:sprite.y,factor,vertical});return sprite;}
 aim(x:number,y:number){this.tx=Math.max(-1,Math.min(1,x));this.ty=Math.max(-1,Math.min(1,y));}
 update(dt:number){this.elapsed+=Math.min(dt,50);const mix=1-Math.exp(-dt/155);const drift=this.reducedMotion?0:Math.sin(this.elapsed*.00032)*.11;const x=this.reducedMotion?0:Math.max(-1,Math.min(1,this.tx+drift));const y=this.reducedMotion?0:Math.max(-1,Math.min(1,this.ty+drift*.45));this.px+=(x-this.px)*mix;this.py+=(y-this.py)*mix;for(const p of this.planes){p.sprite.setPosition(p.x+this.px*15*p.factor,p.y+this.py*8*p.vertical);}this.scene.cameras.main.scrollX=-this.px*5;this.scene.cameras.main.scrollY=-this.py*3;}
 // Cut a layer and repair only the narrow region that can become visible behind it.
 // The far interior of the hole is never exposed at the rig's bounded travel.
 makeCutout(sourceKey:string,layerKey:string,plateKey:string,polygon:Point[]){
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas 2D unavailable');
  const src=this.scene.textures.get(sourceKey).getSourceImage() as unknown as CanvasImageSource;
  ctx.drawImage(src,0,0,W,H);
  const mask=document.createElement('canvas');mask.width=W;mask.height=H;const m=mask.getContext('2d');if(!m)throw Error('Mask unavailable');
  m.beginPath();polygon.forEach(([x,y],i)=>i?m.lineTo(x*2,y*2):m.moveTo(x*2,y*2));m.closePath();m.fillStyle='white';m.fill();
  const alpha=m.getImageData(0,0,W,H).data;const image=ctx.getImageData(0,0,W,H);const data=image.data;
  const foreground=ctx.createImageData(W,H);foreground.data.set(data);
  for(let i=0;i<alpha.length;i+=4)foreground.data[i+3]=alpha[i+3];
  const fg=document.createElement('canvas');fg.width=W;fg.height=H;fg.getContext('2d')!.putImageData(foreground,0,0);this.scene.textures.addCanvas(layerKey,fg);
  // Multi-source flood fill extends nearby background colors under the original silhouette.
  // No duplicate silhouette can remain behind the moving foreground.
  const count=W*H,queue=new Int32Array(count),distance=new Uint8Array(count);distance.fill(255);let head=0,tail=0;
  for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(alpha[i*4+3]>0)continue;if(alpha[(i-1)*4+3]||alpha[(i+1)*4+3]||alpha[(i-W)*4+3]||alpha[(i+W)*4+3]){distance[i]=0;queue[tail++]=i;}}
  while(head<tail){const i=queue[head++],d=distance[i];if(d>=48)continue;const x=i%W;for(const n of [x>0?i-1:-1,x<W-1?i+1:-1,i-W,i+W]){if(n<0||n>=count||distance[n]!==255||!alpha[n*4+3])continue;distance[n]=d+1;data[n*4]=data[i*4];data[n*4+1]=data[i*4+1];data[n*4+2]=data[i*4+2];queue[tail++]=n;}}
  ctx.putImageData(image,0,0);this.scene.textures.addCanvas(plateKey,canvas);
 }
 prepare(){this.makeCutout('room','livingForeground','livingMidplate',sofa);this.makeCutout('livingMidplate','livingTable','livingPlate',table);this.makeCutout('bathBackground','bathDoor','bathMidplate',doorway);this.makeCutout('bathMidplate','bathCabinet','bathPlate',bathCabinet);}
}
