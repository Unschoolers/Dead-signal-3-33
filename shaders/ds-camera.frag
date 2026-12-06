#pragma phaserTemplate(shaderName)
precision highp float;
uniform sampler2D uMainSampler;
uniform vec2 uResolution;
uniform float uTime;
uniform float uBath;
uniform float uFlash;
uniform float uSignal;
uniform float uMirror;
uniform float uThreat;
uniform float uReduced;
uniform vec2 uFocus;
uniform vec2 uOrigin;
uniform float uZoom;
varying vec2 outTexCoord;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*4375.17);}
float oval(vec2 p,vec2 center,vec2 size){return 1.-smoothstep(.65,1.,length((p-center)/size));}
vec2 safeUV(vec2 p){return clamp(p,vec2(.001),vec2(.999));}
float boxMask(vec2 p,vec2 low,vec2 high){vec2 a=smoothstep(low,low+vec2(.012),p)*(1.-smoothstep(high-vec2(.012),high,p));return a.x*a.y;}
void main(){
 vec2 uv=outTexCoord;
 // Filter UVs are framebuffer coordinates. Map to authored room coordinates.
 vec2 p=(uv-.5)/uZoom+.5+uOrigin;
 vec2 q=uv;
 float window=boxMask(p,vec2(.057,.018),vec2(.218,.64))*(1.-uBath);
 vec2 grid=vec2(p.x*105.,p.y*20.-uTime*.38);
 vec2 cell=floor(grid);
 vec2 local=fract(grid)-.5;
 local.x+=(hash(cell)-.5)*.55;
 float drop=1.-smoothstep(.045,.19,length(local*vec2(1.,.3)));
 float trail=exp(-abs(local.x)*42.)*smoothstep(-.5,.25,local.y);
 q+=vec2(local.x*drop*.008,sin(grid.y*6.283)*drop*.002)*window;
 float mirror=oval(p,vec2(.66,.31),vec2(.115,.19))*uBath*uMirror;
 q.x+=sin(p.y*65.+uTime*1.1)*.006*mirror;
 float apparition=oval(p,mix(vec2(.885,.54),vec2(.40,.58),uBath),vec2(.08,.24))*uThreat;
 q+=vec2(sin(p.y*85.+uTime),cos(p.x*72.-uTime))*.003*apparition;
 q=safeUV(q);
 float focus=clamp(length((p-uFocus)*vec2(1.5,1.)),0.,1.);
 // Screen-space lens approximation: focus follows the selected point.
 float blur=smoothstep(.12,.65,focus)*3.5*(1.-uReduced*.45);
 vec2 d=vec2(blur)/uResolution;
 vec4 c=texture2D(uMainSampler,q)*.40;
 c+=texture2D(uMainSampler,safeUV(q+vec2(d.x,d.y)))*.15;
 c+=texture2D(uMainSampler,safeUV(q-vec2(d.x,d.y)))*.15;
 c+=texture2D(uMainSampler,safeUV(q+vec2(d.x,-d.y)))*.15;
 c+=texture2D(uMainSampler,safeUV(q+vec2(-d.x,d.y)))*.15;
 vec3 rgb=c.rgb;
 float tv=oval(p,vec2(.51,.47),vec2(.42,.38))*(1.-uBath)*uSignal;
 float lightning=oval(p,vec2(.13,.30),vec2(.87,.87))*uFlash*(1.-uBath);
 // Light multiplies existing photographic detail; dark pixels remain dark.
 rgb*=vec3(1.)+tv*vec3(.13,.28,.40)+lightning*vec3(.38,.62,.93);
 rgb+=rgb*tv*.12;
 rgb+=window*(drop*.035+trail*.012)*vec3(.65,.83,1.);
 rgb*=1.-mirror*.12;
 float l=dot(rgb,vec3(.2126,.7152,.0722));
 rgb=mix(vec3(l),rgb,.85);
 rgb*=mix(vec3(.96,.99,1.035),vec3(1.045,1.00,.92),uBath);
 // Gentle halation from the same lens samples.
 rgb+=max(rgb-.55,0.)*.055;
 float v=length((uv-.5)*vec2(1.15,.9));
 rgb*=1.-smoothstep(.24,.76,v)*.32;
 float grain=hash(floor(uv*uResolution)+vec2(floor(uTime*18.),0.))-.5;
 rgb+=grain*.028*(.45+.55*(1.-l));
 gl_FragColor=vec4(clamp(rgb,0.,c.a),c.a);
}