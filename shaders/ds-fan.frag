#pragma phaserTemplate(shaderName)
precision mediump float;
uniform sampler2D uMainSampler;
uniform float uRunning;
varying vec2 outTexCoord;
void main(){
 vec2 p=outTexCoord-.5;
 vec4 c=vec4(0.);
 // A shutter integrates one continuous exposure of the rotor, not extra sprites.
 for(int i=0;i<13;i++){
  float a=(float(i)-6.0)*.29*uRunning;
  mat2 m=mat2(cos(a),-sin(a),sin(a),cos(a));
  vec2 q=m*p+.5;
  c+=texture2D(uMainSampler,clamp(q,0.,1.))*step(max(abs(q.x-.5),abs(q.y-.5)),.5);
 }
 gl_FragColor=c/13.0;
}