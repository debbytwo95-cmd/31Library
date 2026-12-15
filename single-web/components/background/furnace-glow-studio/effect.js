/* Furnace Glow: a trough of red light painted from light kernels and curved strands, veiled by drifting fog,
   with two light pulses running along the floor line and a pixel-dot shimmer. WebGL2, no dependencies. */
window.mountFurnaceGlow = function mountFurnaceGlow(root, options = {}) {
  root.libraryComponent?.destroy();
  const defaults = {
    flow:100, glow:100,
    fogDensity:49, fogTurbulence:76, fogScale:59, fogRadius:55, fogDiffusion:50, fogLuminance:32, fogScatter:28, fogSpeed:50,
    coreThickness:23, coreLength:41.4,
    leftThickness:13, leftLength:14.6, leftSpeed:21,
    rightThickness:3, rightLength:22.4, rightSpeed:15,
    dots:100, dotPitch:8, dotSpeed:25,
    title:'FURNACE', titleSize:37, titleSpacing:105, titleY:43.8,
    glowColor:'#f6342b', fogColor:'#ff8285', beamColor:'#ff5458', dotLight:'#ffaaa5', dotDeep:'#ae0020', titleColor:'#ffffff', background:'#000000',
    autoplay:true
  };
  const limits = {
    flow:[0,300], glow:[0,200],
    fogDensity:[0,100], fogTurbulence:[0,100], fogScale:[10,100], fogRadius:[0,100], fogDiffusion:[0,100], fogLuminance:[0,100], fogScatter:[0,100], fogSpeed:[0,100],
    coreThickness:[0,100], coreLength:[5,100],
    leftThickness:[0,60], leftLength:[4,60], leftSpeed:[0,100], rightThickness:[0,60], rightLength:[4,60], rightSpeed:[0,100],
    dots:[0,100], dotPitch:[4,24], dotSpeed:[0,100],
    titleSize:[12,120], titleSpacing:[0,160], titleY:[5,75]
  };
  const colorKeys = ['glowColor','fogColor','beamColor','dotLight','dotDeep','titleColor','background'];
  // The artwork is 1230 units tall at any size; x is measured from the nearer side edge and mirrored at the centre.
  const art = {height:1230, half:720, top:27};
  // Fixed placement, in fractions of the canvas from the top left. `phase` is where a pulse starts in its cycle.
  const scene = {
    fog:{x:.4762, y:.5267, drift:.5, chroma:.36},
    core:{x:.6178, y:.8005, phase:.46, opacity:.96},
    left:{x:-.008, y:.7817, phase:1, opacity:.52},
    right:{x:.9485, y:.8176, phase:.45, opacity:1, turn:.4995},
    dots:{x:.5064, y:.7062, scale:5.472, turn:-.0054, shift:.3, chroma:.52, displace:.09},
    titleShift:13.5
  };
  // Light kernels: x, y, ln sigma x, ln sigma y, angle, ln r, ln g, ln b, ln alpha. Units of 100 art units.
  const kernels = [
    1.467,7.128,-.282,.104,-.343,-4.109,-2.922,-15.862,.746, .803,6.969,-3.065,-.324,-.238,-.081,-1.576,-1.971,-11.414, .594,7.487,-2.188,-.38,-.314,-.387,-.864,-1.345,-12.887,
    .867,8.444,-2.676,-.873,-.395,.682,-.131,-.452,-12.289, 1.103,8.265,-1.855,-.049,-.403,.36,-2.149,-2.617,-12.108, 1.163,8.172,-.728,.37,-.177,-.011,-3.034,-2.583,-1.12,
    1.141,8.959,-1.287,-2.554,.929,-.454,-.668,-1.199,-12.302, 1.664,9.181,-.684,-1.517,.23,.26,-1.899,-2.318,-1.082, 2.306,8.972,.002,-.803,.171,-.156,-2.398,-2.652,-4.883,
    3.387,10.034,.379,-1.511,-.074,.18,-4.09,-3.69,-2.662, 4.108,10.296,.26,-2.809,-.01,.078,-8.23,-3.147,-12.507, .407,5.766,-1.37,-.397,-.167,-1.133,-2.691,-3.19,-9.485,
    .347,8.765,-1.241,.1,-.251,-1.295,-2.948,-3.867,-2.257, .714,9.231,-.597,-2.577,.855,-.563,-2.004,-1.727,-9.944, 1.045,9.81,-.988,-1.841,.228,-13.851,-1.049,-1.008,-4.553,
    1.943,9.9,.009,-1.507,.121,.312,-13.287,-12.83,-1.847, 2.247,9.477,.885,-1.648,.068,-1.441,-3.089,-3.329,-3.875, 2.355,10.761,.048,-1.029,.11,-.705,-2.43,-2.883,-2.378,
    .915,6.766,.376,-1.547,.738,-1.923,-3.878,-4.66,-13.758, 4.787,10.439,.461,-1.636,-.07,-1.11,-3.209,-3.527,-3.158, 1.2,10.274,-2.553,-1.038,-1.547,-8.471,-1.321,-1.294,-3.13,
    2.788,8.672,.055,.209,1.623,-1.815,-3.219,-16.79,1.86, 5.857,8.619,.048,.802,-.681,-3.931,-4.537,-17.732,-.802, 2.581,6.072,-.188,.391,1.787,-3.168,-4.957,-16.803,.067,
    4.578,9.945,.038,-.261,.455,-1.863,-2.935,-4.969,.416, 1.111,10.48,-.065,-1.132,.751,-4.236,-2.61,-2.646,-3.439
  ];
  // Strands: floor y, rise, bend x, ln sigma, ln r, ln g, ln b, ln alpha, gain at the edge, gain towards the centre.
  const strands = [
    9.747,1.387,.997,-3.699,5.756,5.589,5.771,-5.632,-8.862,-16.321, 9.783,.313,1.802,-4.078,2.959,1.505,1.754,-9.931,-8.666,-4.104, 9.821,.869,1.059,-4.596,7.925,7.241,7.498,6.798,-13.435,-21.306,
    9.893,.796,1.094,-3.329,.842,-.414,-.411,-10.303,-2.824,-3.125, 9.856,.757,.995,-3.6,-1.81,7.598,7.723,5.174,-12.422,-21.33, 9.978,.159,1.486,-2.947,-.613,1.365,1.095,-11.024,-4.288,-6.384,
    10.088,-.188,1.686,-2.915,.338,1.404,1.159,-2.931,-5.307,-6.296, 10.203,-.222,1.882,-2.912,.464,1.607,1.479,-9.776,-6.264,-6.611, 10.284,-.78,.993,-3.959,-.443,1.732,1.894,-9.244,-5.984,-5.241,
    10.349,-.172,2.132,-4.334,1.902,1.449,1.607,-8.299,-10.81,-3.771, 10.398,-1.308,.997,-3.576,4.825,5.852,5.974,3.476,-11.135,-18.998, 9.826,1.239,1.095,-4.435,1.254,1.627,1.647,-7.989,-4.405,-11.733,
    9.846,1.015,1.065,-4.196,3.65,2.152,2.425,-8.224,-13.518,-5.16, 9.868,.76,1.03,-4.711,-1.556,1.577,1.79,-4.993,-7.402,-7.064, 9.884,.124,1.993,-4.462,3.133,1.687,2.084,-8.335,-10.871,-5.017,
    10.255,-.365,1.32,-4.37,.706,.916,1.12,-9.377,-7.346,-3.581, 10.315,-.693,1.117,-4.342,4.551,5.563,5.769,1.726,-12.04,-16.713, 10.376,-.705,1.229,-4.208,3.033,3.16,3.369,.046,-9.376,-9.639
  ];
  // Where the dots live: x, y, ln sigma x, ln sigma y, angle, ln alpha.
  const dotField = [3.083,5.471,.163,-.122,-.003,-1.943, 3.913,7.054,.16,.387,-1.409,-.98, 4.983,8.528,-.166,.514,1.505,-1.644, 5.317,9.457,.304,-.937,.038,-2.141, 1.992,6.661,-.285,.187,-.1,-2.118];
  const KERNELS = kernels.length / 9, STRANDS = strands.length / 10, FIELD = dotField.length / 6;

  let config = {...defaults}, disposed = false, lost = false, raf = 0, last = 0, lastRender = 0, frame = 0, clock = 0, pace = 0;
  let paused = false, visible = true, active = false, touchId = null, baseDirty = true, titleDirty = true;
  const originalTab = root.getAttribute('tabindex'); root.tabIndex = 0;
  const media = matchMedia('(prefers-reduced-motion: reduce)'), listeners = [];
  const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); root.append(canvas);
  const lettering = document.createElement('canvas');
  let gl, programs = {}, vao, buffer, targets = {}, titleTexture, titleBox = [0,0,0,0];

  const vertex = `#version 300 es
in vec2 position;
out vec2 uv;
void main(){uv=position*.5+.5;gl_Position=vec4(position,0.,1.);}`;

  // Shared by the passes that know the artwork's geometry.
  const geometry = `
uniform vec2 uResolution;
uniform vec2 uStretch;             // edge slope and easing power of the horizontal fit
float artWidth(){return uResolution.x/uResolution.y*${art.height.toFixed(1)};}
// Canvas position to artwork units of 100: the walls keep their shape, the floor takes up the extra width.
vec2 toArt(vec2 uv){
  float t=min(uv.x,1.-uv.x)*2.;
  float x=uStretch.x*t+(1.-uStretch.x)*pow(max(t,1e-5),uStretch.y);
  return vec2(x*${(art.half / 100).toFixed(2)},((1.-uv.y)*${art.height.toFixed(1)}+${art.top.toFixed(1)})/100.);
}`;

  // Static pass: the trough itself. Optical depth is summed, then exposed as 1 - exp(-depth).
  const baseSource = `#version 300 es
precision highp float;precision highp int;
in vec2 uv;out vec4 fragColor;
uniform vec4 uKernelA[${KERNELS}],uKernelB[${KERNELS}];uniform vec2 uKernelS[${KERNELS}];
uniform vec4 uStrandA[${STRANDS}],uStrandB[${STRANDS}];uniform vec2 uStrandG[${STRANDS}];
uniform mat3 uRecolor;uniform float uGlow;
${geometry}
float cell(vec2 p){p=fract(p*vec2(.1031,.1137));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
// Value noise stretched along the light, for the brushed texture of walls and strands. Mean 0, range ±1.
float brush(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(cell(i),cell(i+vec2(1,0)),f.x),mix(cell(i+vec2(0,1)),cell(i+vec2(1,1)),f.x),f.y)*2.-1.;}
void main(){
  vec2 p=toArt(uv);vec4 depth=vec4(0.);
  for(int i=0;i<${KERNELS};i++){
    vec2 d=p-uKernelA[i].xy,cs=uKernelA[i].zw,q=vec2(dot(d,cs),dot(d,vec2(-cs.y,cs.x)))*uKernelS[i];
    depth+=exp(-.5*dot(q,q))*uKernelB[i];
  }
  float edge=exp(-p.x/1.2),centre=p.x/7.2;
  for(int i=0;i<${STRANDS};i++){
    // Softplus bend: straight up the wall, flat along the floor.
    float rise=uStrandA[i].y*.25*log(1.+exp((uStrandA[i].z-p.x)*4.)),t=(p.y-uStrandA[i].x+rise)*uStrandA[i].w;
    depth+=exp(clamp(uStrandB[i]+uStrandG[i].x*edge+uStrandG[i].y*centre-.5*t*t,-30.,5.));
  }
  // Brush marks follow the leaning wall above the bend and fan out with the strands below it.
  float t=max(p.y-5.2,0.),u=p.x-(.12+.1*t+.06*t*t),wall=exp(-u*u/.07)*smoothstep(5.,6.5,p.y)*(1.-smoothstep(9.,9.5,p.y));
  float marks=brush(vec2(u*15.,p.y*.9))*.45+brush(vec2(u*61.+9.,p.y*3.4))*.35+brush(vec2(u*90.+4.,p.y*9.))*.2;
  float lift=.25*log(1.+exp((1.05-p.x)*4.)),slope=(p.y-10.05)/(lift+.08),fan=(1.-smoothstep(.9,1.9,p.x))*smoothstep(.06,.3,abs(p.y-10.05))*smoothstep(8.,9.2,p.y);
  float ridge=1.-abs(brush(vec2(slope*8.,p.x*.8))),rays=brush(vec2(slope*19.+5.,p.x*1.6))*.4+pow(ridge,5.)*1.5-.45;
  fan*=1.-smoothstep(.12,.45,fwidth(slope*8.));   // strands thinner than a pixel would sparkle
  depth.rgb*=1.+marks*wall*.24+rays*fan*.34;
  vec4 c=1.-exp(-depth*vec4(vec3(uGlow),1.));
  c.g=min(c.g,.33*c.r+.9*c.b+.002);   // the dim rim stays brown, never olive
  fragColor=vec4(clamp(uRecolor*c.rgb,0.,1.),c.a);
}`;

  // Fog density, reused by every later pass. Six octaves of swirling dot noise inside a soft disc.
  const fieldSource = `#version 300 es
precision highp float;precision highp int;
in vec2 uv;out vec4 fragColor;
uniform vec2 uResolution,uFogPos;
uniform float uTime,uDensity,uTurbulence,uScale,uRadius,uDrift;
const float PHI=1.618033988;
const mat3 GOLD=mat3(-.571464913,.814921382,.096597072,-.278044873,-.303026659,.911518454,.772087367,.494042493,.399753815);
mat2 spin(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
float dotNoise(vec3 p){return dot(cos(GOLD*p),sin(PHI*p*GOLD));}
void main(){
  float ratio=uResolution.x/uResolution.y,time=uTime*.05;vec2 d=(uv-uFogPos)*vec2(ratio,1.);
  vec3 p=vec3(d*(20.*uScale/(ratio+1.))*spin(-.785398163)-time*.4*uDrift,time);
  mat2 step2=mat2(.6,-.8,.8,.6),turn=step2;float sum=0.,amp=1.+uTurbulence*10.;
  for(int i=0;i<6;i++){
    float theta=time+float(i);
    p.xy*=1.41421356;p.xy+=sin(turn*p.xy*1.41421356+theta)*.2;
    sum+=dotNoise(vec3(p.xy*turn,p.z+theta))*amp*turn[0][0];amp*=.70710678;turn*=step2;
  }
  float disc=max(0.,1.-length(d)*4.*(1.-uRadius)),n=smoothstep(-3.,3.,sum/6.-3.+uDensity*6.)*disc;
  fragColor=vec4(2.*n/(1.+n),0.,0.,1.);
}`;

  // One direction of the fog's light diffusion; the radius follows the fog density.
  const blurSource = `#version 300 es
precision highp float;
in vec2 uv;out vec4 fragColor;
uniform sampler2D uSource,uField;uniform vec2 uResolution,uDirection;uniform float uDiffusion;
void main(){
  float radius=mix(.01,.03,4.*texture(uField,uv).r*max(uDiffusion,.1));
  vec2 dir=normalize(uDirection)/vec2(uResolution.x/uResolution.y,1.);
  vec4 sum=texture(uSource,uv);float total=1.;
  for(int i=1;i<=8;i++){
    float w=exp(-float(i)/3.);vec2 o=radius*float(i)/8.*dir;
    sum+=(texture(uSource,uv+o)+texture(uSource,uv-o))*w;total+=2.*w;
  }
  sum+=(texture(uSource,uv+2.*radius*dir)+texture(uSource,uv-2.*radius*dir))*.0694877;
  fragColor=sum/total;
}`;

  const composeSource = `#version 300 es
precision highp float;precision highp int;
in vec2 uv;out vec4 fragColor;
uniform sampler2D uBase,uBlurred,uField,uTitle;
uniform vec3 uFogColor,uBeamColor,uDotLight,uDotDeep,uTitleColor,uBackground;
uniform float uDiffusion,uChroma,uLuminance,uScatter;
uniform vec4 uBeamPos[3];          // x, y, pulse centre, turn
uniform vec3 uBeamShape[3];        // thickness, length, opacity
uniform vec4 uDotPlace;            // x, y, scale, z
uniform vec4 uDotShape;            // pitch, rotation, colour shift, amount
uniform float uDotChroma,uDisplace;
uniform vec4 uDotFieldA[${FIELD}],uDotFieldB[${FIELD}];
uniform vec4 uTitleBox;
${geometry}
const float TAU=6.28318530718;
uint scramble(uvec2 v){v=v*1664525u+1013904223u;v.x+=v.y*v.y*1664525u+1013904223u;v.y+=v.x*v.x*1664525u+1013904223u;v^=v>>16;v.x+=v.y*v.y*1664525u+1013904223u;v.y+=v.x*v.x*1664525u+1013904223u;return v.x^v.y;}
float hash(vec2 p){return float(scramble(floatBitsToUint(p)))/4294967295.;}
vec3 filmic(vec3 x){return x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);}

// Light line with a soft pulse on it: a ridge of inverse distance, faded along its length.
vec3 beam(int i){
  float a=-uBeamPos[i].w*TAU;vec2 dir=vec2(cos(a),sin(a)),d=uv-uBeamPos[i].xy;
  float along=dot(d,dir),off=length(d-along*dir);
  float b=uBeamShape[i].x*.25/max(1e-4,smoothstep(0.,.4,off+.02))*(1.-off)*(1.-off);
  b*=1.-smoothstep(0.,uBeamShape[i].y,abs(along-uBeamPos[i].z));
  return tanh(min(b*uBeamColor,40.))*uBeamShape[i].z;
}

// Simplex-type noise on a body-centred lattice, after K.jpg's public-domain OpenSimplex2S.
vec4 permute(vec4 t){return t*(t*34.+133.);}
vec3 gradient(float h){
  vec3 cube=mod(floor(h/vec3(1.,2.,4.)),2.)*2.-1.,edge=cube;float axis=floor(h/16.);
  if(axis<.5)edge.x=0.;else if(axis<1.5)edge=vec3(0.,0.,2.*edge.z);else edge.y=0.;
  float kind=mod(floor(h/8.),2.);
  return (edge*1.22474487139+mix(cube,edge+cross(cube,edge),kind))*(1.-.042942436724648*kind)*3.5946317686139;
}
float lattice(vec3 X){
  vec3 b=floor(X);vec4 f=vec4(X-b,2.5);
  vec3 a1=b+floor(dot(f,vec4(.25)));
  vec3 a2=b+vec3(1,0,0)+vec3(-1,1,1)*floor(dot(f,vec4(-.25,.25,.25,.35)));
  vec3 a3=b+vec3(0,1,0)+vec3(1,-1,1)*floor(dot(f,vec4(.25,-.25,.25,.35)));
  vec3 a4=b+vec3(0,0,1)+vec3(1,1,-1)*floor(dot(f,vec4(.25,.25,-.25,.35)));
  vec4 h=permute(mod(vec4(a1.x,a2.x,a3.x,a4.x),289.));h=permute(mod(h+vec4(a1.y,a2.y,a3.y,a4.y),289.));
  h=mod(permute(mod(h+vec4(a1.z,a2.z,a3.z,a4.z),289.)),48.);
  vec3 d1=X-a1,d2=X-a2,d3=X-a3,d4=X-a4;
  vec4 w=max(.75-vec4(dot(d1,d1),dot(d2,d2),dot(d3,d3),dot(d4,d4)),0.);w*=w;w*=w;
  return dot(w,vec4(dot(d1,gradient(h.x)),dot(d2,gradient(h.y)),dot(d3,gradient(h.z)),dot(d4,gradient(h.w))));
}
float simplex(vec2 p,float z){
  float s=p.x+p.y;vec3 q=vec3(p-.211324865*s+.577350269*z,.577350269*(z-s));
  return lattice(q)+lattice(q+144.5);
}
// Two colours joined by a cosine, with a small chromatic ripple across the axis between them.
vec3 shimmer(float t){
  vec3 amp=.5*(uDotDeep-uDotLight),c=.5*(uDotLight+uDotDeep)+amp*cos(TAU*t);
  vec3 axis=length(amp)>1e-4?normalize(amp):vec3(1.,0.,0.),side=abs(axis.x)>.9?vec3(0.,1.,0.):vec3(1.,0.,0.);
  vec3 t1=normalize(cross(axis,side)),t2=normalize(cross(axis,t1));
  c+=(.24*length(amp)+.02)*uDotChroma*(t1*sin(TAU*(t*2.+.123))+t2*sin(TAU*(t*2.+.437)));
  return 1./(1.+exp(-c*4.+.25)*7.5);
}
vec3 pinLight(vec3 top,vec3 under){return mix(min(under,2.*top),max(under,2.*(top-.5)),step(vec3(.50001),top));}
// Box-filtered 50% duty pulse, so small dots stay even at any canvas size.
vec2 ramp(vec2 x){return floor(x)*.5+min(fract(x),.5);}
float dotMask(vec2 at){
  vec2 q=toArt(at);if(q.y>9.96)return 0.;
  float density=0.;
  for(int i=0;i<${FIELD};i++){
    vec2 d=q-uDotFieldA[i].xy,cs=uDotFieldA[i].zw,e=vec2(dot(d,cs),dot(d,vec2(-cs.y,cs.x)))*uDotFieldB[i].xy;
    density+=uDotFieldB[i].z*exp(-.5*dot(e,e));
  }
  if(density<.004)return 0.;
  vec2 g=vec2(at.x*artWidth()+1.,(1.-at.y)*${art.height.toFixed(1)}+${(art.top + 1).toFixed(1)})/uDotShape.x;
  float w=${art.height.toFixed(1)}/uResolution.y/uDotShape.x;vec2 cover=(ramp(g+w*.5)-ramp(g-w*.5))/w;
  float r=float(scramble(uvec2(ivec2(floor(g+.25)))))/4294967295.;
  float v=r<.42?mix(.2,.46,smoothstep(0.,.2,r)):.48+(r-.42)*3.1;
  return clamp(density*v,0.,.95)*cover.x*cover.y;
}

void main(){
  // Fog over the trough: diffused light, a tinted haze and fine grain, added to the sharp picture.
  vec4 base=texture(uBase,uv),soft=texture(uBlurred,uv);float fog=clamp(texture(uField,uv).r,0.,1.);
  vec2 away=uv-.5;vec2 split=away/max(length(away),1e-4)*fog*.025*uDiffusion*uChroma/vec2(uResolution.x/uResolution.y,1.);
  vec3 haze=vec3(texture(uBlurred,uv-split).r,soft.g,texture(uBlurred,uv+split).b);
  haze=(filmic(haze*(uLuminance+.5))+hash(uv+fog*.5)*.05+uScatter*.25*fog)*uFogColor*fog;
  vec3 color=min(base.rgb+haze,1.);
  for(int i=0;i<3;i++)color=min(color+beam(i),1.);
  float dots=dotMask(uv+(color.rg*2.-1.)*.1*uDisplace)*uDotShape.w;
  if(dots>0.){
    float a=uDotShape.y*TAU;vec2 p=(uv-uDotPlace.xy)*vec2(uResolution.x/uResolution.y,1.)*uDotPlace.z*mat2(cos(a),-sin(a),sin(a),cos(a));
    float n=simplex(p*.35,uDotPlace.w)*.5+.5;
    color=mix(color,clamp(pinLight(color,shimmer(n+uDotShape.z)),0.,1.),dots);
  }
  // The title sits behind the artwork. On a dark ground the light simply adds; on a light ground it also covers.
  vec2 tq=(uv-uTitleBox.xy)/max(uTitleBox.zw,1e-5);
  float ink=all(greaterThan(tq,vec2(0.)))&&all(lessThan(tq,vec2(1.)))?texture(uTitle,tq).a:0.;
  float peak=max(color.r,max(color.g,color.b)),bright=dot(uBackground,vec3(.299,.587,.114));
  vec3 under=mix(uBackground*(1.-peak),uTitleColor,ink)*(1.-mix(soft.a,peak,bright));
  fragColor=vec4(color+under+(hash(gl_FragCoord.xy)-.5)/255.,1.);
}`;

  function listen(target, type, handler, settings) { target.addEventListener(type, handler, settings); listeners.push(() => target.removeEventListener(type, handler, settings)); }
  const rgb = hex => [1,3,5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const rows = (list, size) => Array.from({length:list.length / size}, (_, i) => list.slice(i * size, i * size + size));
  // Maps the painted red onto glowColor while whites stay white; the default colour gives the identity.
  function recolor() {
    const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]], white = [1,1,1];
    const from = rgb(defaults.glowColor), to = rgb(config.glowColor), a = [from, white, cross(from, white)], b = [to, white, cross(to, white)];
    const inverse = [cross(a[1], a[2]), cross(a[2], a[0]), cross(a[0], a[1])], det = a[0].reduce((s, v, i) => s + v * inverse[0][i], 0), out = [];
    for (let col = 0; col < 3; col++) for (let row = 0; row < 3; row++) out.push(b.reduce((s, v, k) => s + v[row] * inverse[k][col], 0) / det);
    return out;
  }

  function fallback(message) {
    let note = root.querySelector('.furnace-fallback');
    if (!message) { note?.remove(); return; }
    if (!note) { note = document.createElement('p'); note.className = 'furnace-fallback'; note.setAttribute('role', 'status'); root.append(note); }
    note.textContent = message;
  }
  function compile(type, source) {
    const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { const log = gl.getShaderInfoLog(shader); gl.deleteShader(shader); throw new Error(log || 'shader'); }
    return shader;
  }
  function link(source) {
    const vs = compile(gl.VERTEX_SHADER, vertex), fs = compile(gl.FRAGMENT_SHADER, source), program = gl.createProgram();
    gl.attachShader(program, vs); gl.attachShader(program, fs); gl.bindAttribLocation(program, 0, 'position'); gl.linkProgram(program); gl.deleteShader(vs); gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'program');
    const at = {};
    for (let i = 0, count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i < count; i++) { const {name} = gl.getActiveUniform(program, i); at[name.replace('[0]', '')] = gl.getUniformLocation(program, name); }
    return {program, at};
  }
  function texture() {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    return t;
  }
  function setup() {
    gl = canvas.getContext('webgl2', {alpha:false, antialias:false, depth:false, stencil:false, powerPreference:'high-performance'});
    if (!gl) { root.dataset.renderer = 'none'; fallback('当前浏览器不支持 WebGL2，无法显示熔炉辉光。'); return; }
    try { programs = {base:link(baseSource), field:link(fieldSource), blur:link(blurSource), compose:link(composeSource)}; }
    catch (error) {
      if (gl.isContextLost()) return;
      root.dataset.renderer = 'error'; gl = null; fallback('着色器初始化失败。'); console.error('Furnace Glow:', error.message); return;
    }
    vao = gl.createVertexArray(); buffer = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    targets = {}; ['base','field','a','b'].forEach(name => { targets[name] = {texture:texture(), buffer:gl.createFramebuffer(), w:0, h:0}; });
    titleTexture = texture(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); baseDirty = titleDirty = true;
    const b = programs.base, c = programs.compose, k = rows(kernels, 9), s = rows(strands, 10), d = rows(dotField, 6);
    gl.useProgram(b.program);
    gl.uniform4fv(b.at.uKernelA, k.flatMap(v => [v[0], v[1], Math.cos(v[4]), Math.sin(v[4])]));
    gl.uniform2fv(b.at.uKernelS, k.flatMap(v => [Math.exp(-v[2]), Math.exp(-v[3])]));
    gl.uniform4fv(b.at.uKernelB, k.flatMap(v => v.slice(5).map(Math.exp)));
    gl.uniform4fv(b.at.uStrandA, s.flatMap(v => [v[0], v[1], v[2], Math.exp(-v[3])]));
    gl.uniform4fv(b.at.uStrandB, s.flatMap(v => v.slice(4, 8))); gl.uniform2fv(b.at.uStrandG, s.flatMap(v => v.slice(8)));
    gl.useProgram(c.program);
    gl.uniform4fv(c.at.uDotFieldA, d.flatMap(v => [v[0], v[1], Math.cos(v[4]), Math.sin(v[4])]));
    gl.uniform4fv(c.at.uDotFieldB, d.flatMap(v => [Math.exp(-v[2]), Math.exp(-v[3]), Math.exp(v[5]), 0]));
    root.dataset.renderer = 'WebGL'; fallback('');
  }
  function release() {
    if (!gl) return;
    Object.values(programs).forEach(p => gl.deleteProgram(p.program)); Object.values(targets).forEach(t => { gl.deleteTexture(t.texture); gl.deleteFramebuffer(t.buffer); });
    gl.deleteTexture(titleTexture); gl.deleteBuffer(buffer); gl.deleteVertexArray(vao); programs = {}; targets = {};
  }

  function resize() {
    const width = root.clientWidth, height = root.clientHeight; if (!width || !height) return false;
    let ratio = Math.min(1.5, devicePixelRatio || 1);
    ratio *= Math.min(1, Math.sqrt(2.6e6 / (width * height * ratio * ratio)));
    const w = Math.max(2, Math.round(width * ratio)), h = Math.max(2, Math.round(height * ratio));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; baseDirty = titleDirty = true; }
    // Fog and its diffusion are soft, so half resolution is enough.
    [['base', w, h], ...['field','a','b'].map(name => [name, Math.ceil(w / 2), Math.ceil(h / 2)])].forEach(([name, tw, th]) => {
      const t = targets[name]; if (t.w === tw && t.h === th) return;
      t.w = tw; t.h = th; gl.bindTexture(gl.TEXTURE_2D, t.texture); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.buffer); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.texture, 0);
    });
    return true;
  }
  function letterTitle() {
    titleDirty = false; titleBox = [0,0,0,0]; const text = [...config.title]; if (!config.title.trim()) return;
    const W = canvas.width, H = canvas.height, unit = H / art.height, family = getComputedStyle(root).fontFamily, ctx = lettering.getContext('2d');
    const measure = (size, gap) => { ctx.font = `400 ${size}px ${family}`; const widths = text.map(c => ctx.measureText(c).width); return {widths, span:widths.reduce((a, b) => a + b, 0) + gap * (text.length - 1)}; };
    let size = config.titleSize * unit, gap = config.titleSpacing * unit, m = measure(size, gap);
    const fit = Math.min(1, W * .86 / m.span); if (fit < 1) { size *= fit; gap *= fit; m = measure(size, gap); }
    const pad = Math.ceil(size * .4), cw = Math.ceil(m.span) + pad * 2, ch = Math.ceil(size * 1.6); lettering.width = cw; lettering.height = ch;
    ctx.font = `400 ${size}px ${family}`; ctx.fillStyle = '#fff'; ctx.textBaseline = 'alphabetic'; let x = pad;
    text.forEach((c, i) => { ctx.fillText(c, x, ch / 2 + size * .364); x += m.widths[i] + gap; });
    gl.bindTexture(gl.TEXTURE_2D, titleTexture); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, lettering); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    const left = Math.round(W / 2 + scene.titleShift * unit * fit - cw / 2), top = Math.round(config.titleY / 100 * H - ch / 2);
    titleBox = [left / W, 1 - (top + ch) / H, cw / W, ch / H];
  }
  function pass(name, target) {
    const p = programs[name]; gl.useProgram(p.program); gl.bindFramebuffer(gl.FRAMEBUFFER, target ? target.buffer : null); gl.viewport(0, 0, target ? target.w : canvas.width, target ? target.h : canvas.height);
    gl.uniform2f(p.at.uResolution, canvas.width, canvas.height);
    return p.at;
  }
  function bind(slot, location, value) { gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(gl.TEXTURE_2D, value); gl.uniform1i(location, slot); }
  // Slope at the edge and easing power, so walls keep their width while the floor stretches with the canvas.
  function stretch() {
    const half = canvas.width / canvas.height * art.height / 2 / art.half; return half <= 1 ? [1, 2] : [half, Math.min(2, .96 * half / (half - 1))];
  }
  function draw() {
    if (disposed || lost || !gl || !programs.base || !resize()) return;
    const c = config, fit = stretch(), ticks = clock * 60, percent = (u, names) => Object.entries(names).forEach(([name, key]) => gl.uniform1f(u[name], c[key] / 100)); let u;
    gl.activeTexture(gl.TEXTURE0); gl.bindVertexArray(vao); if (titleDirty) letterTitle();
    if (baseDirty) {
      baseDirty = false; u = pass('base', targets.base); gl.uniform2fv(u.uStretch, fit); gl.uniformMatrix3fv(u.uRecolor, false, recolor()); percent(u, {uGlow:'glow'}); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    u = pass('field', targets.field); gl.uniform2f(u.uFogPos, scene.fog.x, 1 - scene.fog.y); gl.uniform1f(u.uTime, ticks * c.fogSpeed / 100); gl.uniform1f(u.uDrift, scene.fog.drift);
    percent(u, {uDensity:'fogDensity', uTurbulence:'fogTurbulence', uScale:'fogScale', uRadius:'fogRadius'}); gl.drawArrays(gl.TRIANGLES, 0, 3);
    let source = targets.base; [[1,0],[0,1],[1,1],[1,-1]].forEach((direction, i) => {
      const target = i % 2 ? targets.b : targets.a; u = pass('blur', target); bind(0, u.uSource, source.texture); bind(1, u.uField, targets.field.texture);
      gl.uniform2fv(u.uDirection, direction); percent(u, {uDiffusion:'fogDiffusion'}); gl.drawArrays(gl.TRIANGLES, 0, 3); source = target;
    });
    u = pass('compose', null); bind(0, u.uBase, targets.base.texture); bind(1, u.uBlurred, source.texture); bind(2, u.uField, targets.field.texture); bind(3, u.uTitle, titleTexture);
    gl.uniform2fv(u.uStretch, fit); percent(u, {uDiffusion:'fogDiffusion', uLuminance:'fogLuminance', uScatter:'fogScatter'}); gl.uniform1f(u.uChroma, scene.fog.chroma);
    Object.entries({uFogColor:'fogColor', uBeamColor:'beamColor', uDotLight:'dotLight', uDotDeep:'dotDeep', uTitleColor:'titleColor', uBackground:'background'}).forEach(([name, key]) => gl.uniform3fv(u[name], rgb(c[key])));
    const pulses = getPulses(), lines = ['left','right','core'], s = scene.dots;
    gl.uniform4fv(u.uBeamPos, lines.flatMap(name => [scene[name].x, 1 - scene[name].y, pulses[name], scene[name].turn || 0]));
    gl.uniform3fv(u.uBeamShape, lines.flatMap(name => [c[name + 'Thickness'] / 100, c[name + 'Length'] / 100, scene[name].opacity]));
    gl.uniform4f(u.uDotPlace, s.x, 1 - s.y, s.scale, ticks * c.dotSpeed / 100 * .02); gl.uniform4f(u.uDotShape, c.dotPitch, s.turn, s.shift, c.dots / 100);
    gl.uniform1f(u.uDotChroma, s.chroma); gl.uniform1f(u.uDisplace, s.displace); gl.uniform4fv(u.uTitleBox, titleBox);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const running = isRunning();
    root.dataset.motion = media.matches ? 'reduced' : active ? 'active' : running ? 'running' : 'idle';
    root.dataset.running = String(running); root.dataset.time = clock.toFixed(4); root.dataset.frame = String(++frame);
  }
  // Offset of each pulse from its anchor, along its line. A cycle sweeps three canvas widths.
  function getPulses() {
    const at = (name, speed) => { const p = clock * 60 * speed / 1e4 + scene[name].phase; return (p - Math.floor(p)) * 3 - 1.5; };
    return {left:at('left', config.leftSpeed), right:at('right', config.rightSpeed), core:at('core', 0)};
  }

  const isRunning = () => !paused && config.autoplay && visible && !document.hidden && !media.matches && config.flow > 0;
  function tick(now) {
    raf = 0; if (disposed || lost || !gl || document.hidden || !visible) return;
    if (now - lastRender < 15.5) { raf = requestAnimationFrame(tick); return; }
    // A frame's timestamp can precede the wake that asked for it.
    const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = lastRender = now;
    // The clock eases in and out, so leaving a hover-only instance settles instead of snapping.
    const goal = isRunning() || (active && config.flow > 0) ? 1 : 0; pace += (goal - pace) * (1 - Math.exp(-dt * (goal ? 9 : 6))); if (Math.abs(goal - pace) < .01) pace = goal;
    clock += dt * pace * config.flow / 100; draw(); if (goal || pace > 0) raf = requestAnimationFrame(tick);
  }
  function wake() {
    visible = onScreen();
    if (disposed || lost || !gl || document.hidden || !visible) return;
    if (media.matches) { cancelAnimationFrame(raf); raf = 0; pace = 0; draw(); return; }
    if (!raf && (isRunning() || active || pace > 0)) { last = performance.now(); lastRender = 0; raf = requestAnimationFrame(tick); }
  }
  function onScreen() {
    const rect = root.getBoundingClientRect();
    return root.isConnected && rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.right > 0 && rect.top < innerHeight && rect.left < innerWidth;
  }
  function enter() { if (config.autoplay) paused = false; if (active) return; active = true; wake(); }
  function leave() { active = false; wake(); if (!raf) draw(); }
  function releaseTouch() { const id = touchId; touchId = null; if (id !== null && root.hasPointerCapture(id)) root.releasePointerCapture(id); }
  function halt(time) { releaseTouch(); cancelAnimationFrame(raf); raf = 0; pace = 0; active = false; clock = time; }
  function reset() { if (disposed) return; paused = true; halt(0); draw(); }
  function replay() { if (disposed) return; paused = false; halt(0); draw(); wake(); }
  function seek(seconds) { if (disposed || !Number.isFinite(seconds)) return; paused = true; halt(Math.max(0, seconds)); draw(); }
  function play() { if (disposed) return; paused = false; wake(); }
  function pause() { if (disposed) return; paused = true; cancelAnimationFrame(raf); raf = 0; pace = 0; draw(); }
  function update(patch = {}) {
    if (disposed) return;
    Object.entries(patch).forEach(([key, value]) => {
      if (limits[key] && Number.isFinite(value)) config[key] = Math.max(limits[key][0], Math.min(limits[key][1], value));
      else if (colorKeys.includes(key) && /^#[\da-f]{6}$/i.test(value)) config[key] = value.toLowerCase();
      else if (key === 'title' && typeof value === 'string') config.title = [...value].slice(0, 24).join('');
      else if (key === 'autoplay' && typeof value === 'boolean') { config.autoplay = value; paused = !value; }
      else return;
      if (key === 'glow' || key === 'glowColor') baseDirty = true;
      if (['title','titleSize','titleSpacing','titleY'].includes(key)) titleDirty = true;
    });
    root.style.setProperty('--furnace-background', config.background); draw(); wake();
  }

  listen(root, 'pointerenter', event => { if (event.pointerType === 'mouse') enter(); });
  listen(root, 'pointermove', event => { if (event.pointerType === 'mouse') enter(); });
  listen(root, 'pointerdown', event => { if (event.button !== 0) return; if (event.pointerType !== 'mouse') { touchId = event.pointerId; root.setPointerCapture(touchId); } enter(); });
  listen(root, 'pointerleave', () => { if (touchId === null) leave(); });
  listen(root, 'pointerup', event => { if (event.pointerId === touchId) { releaseTouch(); leave(); } });
  listen(root, 'pointercancel', () => { releaseTouch(); leave(); });
  listen(root, 'lostpointercapture', () => { if (touchId !== null) { touchId = null; leave(); } });
  listen(window, 'blur', () => { if (active) leave(); });
  listen(window, 'pagehide', () => { cancelAnimationFrame(raf); raf = 0; });
  listen(window, 'pageshow', () => wake());
  listen(media, 'change', () => { cancelAnimationFrame(raf); raf = 0; draw(); wake(); });
  listen(document, 'visibilitychange', () => { cancelAnimationFrame(raf); raf = 0; if (!document.hidden) { draw(); wake(); } });
  listen(canvas, 'webglcontextlost', event => { event.preventDefault(); lost = true; cancelAnimationFrame(raf); raf = 0; fallback('WebGL 上下文已丢失，等待恢复。'); });
  listen(canvas, 'webglcontextrestored', () => { if (disposed) return; lost = false; setup(); draw(); wake(); });
  const resizer = new ResizeObserver(() => { draw(); wake(); }); resizer.observe(root);
  const viewport = new IntersectionObserver(() => { visible = onScreen(); if (visible) { draw(); wake(); } else { cancelAnimationFrame(raf); raf = 0; } }); viewport.observe(root);
  // The title is drawn into a texture, so redraw it once its font has arrived.
  document.fonts?.load(`400 37px ${getComputedStyle(root).fontFamily}`, 'FURNACE').then(() => { if (!disposed) { titleDirty = true; draw(); } }, () => {});

  function destroy() {
    if (disposed) return; cancelAnimationFrame(raf); raf = 0; releaseTouch(); disposed = true; resizer.disconnect(); viewport.disconnect(); listeners.splice(0).forEach(remove => remove());
    release(); gl?.getExtension('WEBGL_lose_context')?.loseContext(); gl = null; canvas.remove(); root.querySelector('.furnace-fallback')?.remove();
    if (originalTab === null) root.removeAttribute('tabindex'); else root.setAttribute('tabindex', originalTab);
    root.dataset.motion = 'destroyed'; if (root.libraryComponent === api) delete root.libraryComponent;
  }
  const api = {update, reset, replay, seek, play, pause, destroy, getConfig:() => ({...config}), getPulses};
  setup(); update(options); root.libraryComponent = api;
  return api;
};
