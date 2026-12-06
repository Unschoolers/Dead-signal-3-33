#pragma phaserTemplate(shaderName)
precision mediump float;
uniform sampler2D uMainSampler;
uniform float uTime;
uniform float uGlitch;
uniform vec2 uResolution;
varying vec2 outTexCoord;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*4375.17);}
void main(){
 vec2 uv=outTexCoord,p=uv*2.0-1.0;
 vec4 base=texture2D(uMainSampler,uv);
 vec2 q=.5+.5*p*(1.0+.025*dot(p,p));
 float line=floor(q.y*72.0);
 q.x+=sin(q.y*54.0+uTime*3.0)*.0015+uGlitch*(hash(vec2(line,floor(uTime*18.0)))-.5)*.055;
 q=clamp(q,vec2(.002),vec2(.998));
 vec2 dx=vec2(1.1/uResolution.x,0.0);
 vec3 c=vec3(texture2D(uMainSampler,q+dx).r,texture2D(uMainSampler,q).g,texture2D(uMainSampler,q-dx).b);
 vec3 halo=(texture2D(uMainSampler,q+dx*2.5).rgb+texture2D(uMainSampler,q-dx*2.5).rgb)*.5;
 c=mix(c,halo,.18);
 float scan=.86+.14*sin(q.y*uResolution.y*2.0944);
 float noise=(hash(floor(q*uResolution)+floor(uTime*24.0))-.5)*(.045+uGlitch*.16);
 float glass=1.0-.24*pow(length(p)*.68,2.0);
 c=(c*scan*glass+noise)*vec3(.92,1.04,1.07);
 gl_FragColor=vec4(clamp(c,0.0,base.a),base.a);
}