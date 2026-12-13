/* Data Mosaic: WebGL2 layer stack rebuilt from the Unicorn Studio "Automations" template
   (Noise Fill → Circle → Mondrian → Dither → Vignette → Blob Tracking → Outline). */
window.mountDataMosaic = function mountDataMosaic(root, options = {}) {
  root.libraryComponent?.destroy();
  const defaults = {
    background:'#000000', color:'#48c9fb', glow:'#05a6ec', highlight:'#ddd3ff', outline:'#00a7da',
    speed:100, noiseScale:534, noiseDrift:27, noiseSpeed:10, threshold:90,
    mondrianAmount:82, mondrianCurve:98, mondrianSpeed:17, ditherMix:39, ditherSpeed:50,
    glowRadius:18.6, glowMix:27, bandPosition:32, bandRadius:38.4,
    blobCount:8, blobThreshold:55, connectionDistance:50, outlineThickness:39, outlineOpacity:67,
    connections:true, labels:true, autoplay:true
  };
  const limits = {
    speed:[0,200], noiseScale:[0,800], noiseDrift:[0,100], noiseSpeed:[0,100], threshold:[0,100],
    mondrianAmount:[0,100], mondrianCurve:[0,100], mondrianSpeed:[0,100], ditherMix:[0,100], ditherSpeed:[0,100],
    glowRadius:[0,100], glowMix:[0,100], bandPosition:[0,100], bandRadius:[0,100],
    blobCount:[0,16], blobThreshold:[0,100], connectionDistance:[10,150], outlineThickness:[0,100], outlineOpacity:[0,100]
  };
  const colorKeys = ['background','color','glow','highlight','outline'], flagKeys = ['connections','labels','autoplay'];
  // Layer values read from the template's Design panel that are not exposed as workbench controls.
  const scene = {
    noise:{amplitude:1, skew:.79, angle:.25, phase:0, chroma:.5, pos:[.5,.5]},
    circle:{falloff:1.09, skew:.5, angle:14/360, momentum:1},
    mondrian:{angle:0, strength:1, pos:[.5,.5]},
    dither:{threshold:1},
    vignette:{falloff:1, skew:0, mix:1},
    blob:{smoothing:.18, persistence:1, size:.5, fill:.46, lineWidth:.2, labelScale:.2, lineStyle:2},
    outline:{threshold:1, softness:0, intensity:1}
  };
  let config = {...defaults}, disposed=false, lost=false, raf=0, clock=0, last=0, lastRender=0, frame=0;
  let paused=false, visible=true, active=false, touchId=null, moved=false, tracking=false;
  let mouse=[.5,.5], target=[.5,.5];
  const originalTab = root.getAttribute('tabindex'); root.tabIndex = 0;
  const media = matchMedia('(prefers-reduced-motion: reduce)'), listeners = [];
  const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden','true'); root.append(canvas);
  let gl, buffer, vao, programs = {}, textures = {}, targets = {}, sizeKey = '', floatTargets = false, stateIndex = 0, maskIndex = 0;

  const vertex = `#version 300 es
in vec2 position;out vec2 vUv;
void main(){vUv=position*.5+.5;gl_Position=vec4(position,0.,1.);}`;
  const head = `#version 300 es
precision highp float;precision highp int;
in vec2 vUv;out vec4 fragColor;
uniform vec2 uResolution;
const float PI=3.14159265359;const float TAU=6.28318530718;
uvec2 pcg2d(uvec2 v){v=v*1664525u+1013904223u;v.x+=v.y*v.y*1664525u+1013904223u;v.y+=v.x*v.x*1664525u+1013904223u;v^=v>>16;v.x+=v.y*v.y*1664525u+1013904223u;v.y+=v.x*v.x*1664525u+1013904223u;return v;}
float randFibo(vec2 p){uvec2 v=pcg2d(floatBitsToUint(p));return float(v.x^v.y)/float(0xffffffffu);}
float deband(){return (randFibo(gl_FragCoord.xy)-.5)/255.;}
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}
mat2 rot(float a){return mat2(cos(a),-sin(a),sin(a),cos(a));}
vec4 layerMix(vec4 color,vec4 bg,float amount){color.rgb=mix(bg.rgb,color.rgb,amount);color.a=max(bg.a,amount);return color;}
`;
  const shaders = {
    // Noise Fill · Perlin. Drift moves the skewed sampling space; the 90° angle turns it into rightward travel.
    noise: head+`
uniform vec3 uBackground,uColor1,uColor2;uniform vec2 uPos;
uniform float uTime,uScale,uDrift,uDirection,uAngle,uThreshold,uTurbulence,uChroma,uPhase;
vec3 hash33(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yxz+19.19);return -1.+2.*fract(vec3((p.x+p.y)*p.z,(p.x+p.z)*p.y,(p.y+p.z)*p.x));}
float perlin(vec3 p){vec3 i=floor(p),f=p-i,w=f*f*(3.-2.*f);
  float a=dot(f,hash33(i)),b=dot(f-vec3(1,0,0),hash33(i+vec3(1,0,0))),c=dot(f-vec3(0,1,0),hash33(i+vec3(0,1,0))),d=dot(f-vec3(1,1,0),hash33(i+vec3(1,1,0)));
  float e=dot(f-vec3(0,0,1),hash33(i+vec3(0,0,1))),g=dot(f-vec3(1,0,1),hash33(i+vec3(1,0,1))),h=dot(f-vec3(0,1,1),hash33(i+vec3(0,1,1))),k=dot(f-vec3(1),hash33(i+vec3(1)));
  return mix(mix(mix(a,b,w.x),mix(c,d,w.x),w.y),mix(mix(e,g,w.x),mix(h,k,w.x),w.y),w.z);}
vec3 noiseColor(float t,vec3 a,vec3 b,float chroma){
  vec3 mid=.5*(a+b),amp=.5*(b-a),base=mid+amp*cos(TAU*t);
  vec3 axis=length(amp)>.0001?normalize(amp):vec3(1,0,0),ref=abs(axis.x)>.9?vec3(0,1,0):vec3(1,0,0);
  vec3 t1=normalize(cross(axis,ref)),t2=normalize(cross(axis,t1));
  vec3 col=base+(.24*length(amp)+.02)*chroma*(t1*sin(TAU*(t*2.+.123))+t2*sin(TAU*(t*2.+.437)));
  col=1./(1.+exp(-clamp(col,-10.,10.)*4.+.25)*7.5);return clamp(col,0.,1.);}
void main(){
  vec2 aspect=vec2(uResolution.x/uResolution.y,1.);float scale=mix(1.,14.,uScale);
  vec2 st=(vUv-uPos)*aspect*scale*rot(uAngle*TAU);
  vec2 drift=vec2(0.,uDrift*uTime*.0125)*scale;
  float n=perlin(vec3(st*vec2(uDirection,1.-uDirection)-drift,uPhase+uTime*.03));
  float noise=mix(.5,n*.5+.5,uTurbulence*3.2);
  if(uThreshold!=.5)noise=smoothstep(noise-.5,noise+.5,uThreshold);
  vec4 color=vec4(noiseColor(noise,uColor1,uColor2,uChroma)+deband()*.5,1.);
  fragColor=layerMix(clamp(color,0.,1.),vec4(uBackground,1.),1.);
}`,
    // Circle · additive glow that follows the pointer with momentum.
    circle: head+`
uniform sampler2D uTexture;uniform vec3 uColor;uniform vec2 uPos,uMousePos;
uniform float uRadius,uFalloff,uMix,uSkew,uAngle,uTrackMouse;
void main(){
  vec4 bg=texture(uTexture,vUv);vec2 aspect=vec2(uResolution.x/uResolution.y,1.);
  vec2 skew=vec2(max(uSkew,.001),max(1.-uSkew,.001));
  float half_=uRadius*.5,f=max(uFalloff,.001),inner=half_-f*half_*.5,outer=half_+f*half_*.5;
  vec2 pos=uPos+(uMousePos-.5)*uTrackMouse;mat2 r=rot(uAngle*TAU);
  float d=distance(vUv*aspect*r*skew,pos*aspect*r*skew);
  float amount=(1.-smoothstep(inner,outer,d))*uMix;
  fragColor=layerMix(vec4(uColor+bg.rgb,1.),bg,amount);
}`,
    // Mondrian · 16 weighted pixelation grids of different sizes averaged into one UV.
    mondrian: head+`
uniform sampler2D uTexture;uniform vec2 uArtboard,uPos;
uniform float uAmount,uFalloff,uAngle,uTime,uStrength;
vec2 gridOffset(int i){
  const vec2 o[15]=vec2[15](vec2(-.22,-.18),vec2(.18,-.24),vec2(-.14,.20),vec2(.24,.12),vec2(-.30,.02),vec2(.08,-.32),vec2(.30,-.06),vec2(-.06,.30),vec2(.12,.26),vec2(-.26,-.08),vec2(.28,.22),vec2(-.18,.28),vec2(.04,-.20),vec2(-.32,.14),vec2(.22,-.14));
  return i<15?o[i]:vec2(0.);}
vec2 around(vec2 p,vec2 c,mat2 r,float ar){vec2 t=p-c;t.x*=ar;t=r*t;t.x/=ar;return t+c;}
vec2 pixelate(vec2 uv,vec2 anchor,float px,vec2 offset){
  vec2 art=max(min(uResolution,uArtboard),vec2(1.));float short_=max(min(art.x,art.y),.0001);vec2 scale=art/short_;
  float size=px/1000.;vec2 a=anchor*scale;
  vec2 cell=floor(((uv*scale-a)/size)+offset)*size;
  return (cell+(vec2(.5)-offset)*size+a)/scale;}
void main(){
  vec2 uv=vUv;
  if(uAmount>.0001){
    float ar=uResolution.x/uResolution.y,maxPixel=1.+uAmount*50.,power=mix(0.,-.5,uFalloff);
    vec2 sum=vec2(0.);float total=0.;vec2 turned=around(uv,uPos,rot(-uAngle*TAU),ar);
    for(int i=0;i<16;i++){
      float weight=exp(-float(i)/3.),curve=pow(exp(-float(15-i)/3.),power);
      float px=mix(maxPixel,1.,curve),strength=mix(.35,0.,curve);
      vec2 base=gridOffset(i)*strength,sway=normalize(vec2(-base.y,base.x)+vec2(.00001,0.));
      float amount=uTime>0.?sin(uTime*.035+float(i)*1.6180339)*abs(strength)*.18:1.;
      sum+=pixelate(turned,uPos,px,base+sway*amount)*weight;total+=weight;
    }
    uv=mix(uv,around(sum/max(total,.0001),uPos,rot(uAngle*TAU),ar),uStrength);
  }
  fragColor=texture(uTexture,uv);
}`,
    // Dither · blue-noise threshold, one-level quantisation mixed back with the source.
    dither: head+`
uniform sampler2D uTexture,uBlueNoise;uniform vec2 uArtboard;uniform float uAmount,uDither,uTime;
float blueNoise(vec2 st,float delta,float size){
  vec2 art=max(min(uResolution,uArtboard),vec2(1.));ivec2 ts=textureSize(uBlueNoise,0);
  vec4 b=texelFetch(uBlueNoise,ivec2(fract(st*(art/size)/vec2(ts))*vec2(ts))%ts,0);
  return mod((b.r-.5)*TAU+delta*(1./TAU),TAU)/TAU-.005;}
void main(){
  vec4 color=texture(uTexture,vUv);float levels=1./max(.0001,uDither);
  vec3 quantised=floor(color.rgb*levels+blueNoise(vUv,floor(uTime),2.))/levels;
  color.rgb=mix(color.rgb,quantised,uAmount);fragColor=color;
}`,
    // Vignette · skew 0 makes it a horizontal band that only depends on y.
    vignette: head+`
uniform sampler2D uTexture;uniform vec3 uColor;uniform vec2 uPos;uniform float uRadius,uFalloff,uMix,uSkew;
void main(){
  vec4 color=texture(uTexture,vUv);vec2 aspect=vec2(uResolution.x/uResolution.y,1.),skew=vec2(uSkew,1.-uSkew);
  float half_=uRadius*.5,inner=half_-uFalloff*half_*.5,outer=half_+uFalloff*half_*.5;
  float falloff=smoothstep(inner,outer,distance(vUv*aspect*skew,uPos*aspect*skew));
  fragColor=layerMix(vec4(uColor,1.),color,falloff*uMix);
}`,
    // Blob Tracking 1/4 · frame-to-frame luminance motion with rise/fall persistence.
    mask: head+`
uniform sampler2D uTexture,uPrevious;uniform float uThresholdMin,uPersistence;
void main(){
  vec4 current=texture(uTexture,vUv);float l=luma(current.rgb);
  if(current.a<.005&&l<.005){fragColor=vec4(0.);return;}
  vec4 prev=texture(uPrevious,vUv);
  if(all(equal(prev,vec4(0.)))){fragColor=vec4(0.,l,0.,1.);return;}
  float threshold=uThresholdMin*.2,motion=smoothstep(threshold,threshold+.15,abs(l-prev.g));
  float detected=smoothstep(.05,.4,motion),before=prev.r;
  detected=detected>before?mix(before,detected,.6):before*mix(.5,.85,uPersistence);
  fragColor=vec4(detected,l,0.,1.);
}`,
    // Blob Tracking 2/4 · fill and peak field around active motion.
    peak: head+`
uniform sampler2D uTexture;
void main(){
  vec2 texel=1./uResolution,uv=vUv;const float ACTIVE=.02;const float FILL=6.;
  float center=texture(uTexture,uv).r,quick=center;
  quick=max(quick,texture(uTexture,uv+vec2(4,0)*texel).r);quick=max(quick,texture(uTexture,uv-vec2(4,0)*texel).r);
  quick=max(quick,texture(uTexture,uv+vec2(0,4)*texel).r);quick=max(quick,texture(uTexture,uv-vec2(0,4)*texel).r);
  if(quick<ACTIVE*.5){fragColor=vec4(0.,.5,.5,0.);return;}
  float nearest=center>ACTIVE?0.:FILL+1.,maxValue=center;vec2 gradient=vec2(0.);
  for(int i=0;i<8;i++){vec2 dir=vec2(cos(float(i)*.7853981634),sin(float(i)*.7853981634));
    for(float d=2.;d<=FILL;d+=2.){float v=texture(uTexture,uv+dir*d*texel).r;
      if(v>ACTIVE)nearest=min(nearest,d);maxValue=max(maxValue,v);if(v>.01)gradient+=dir*d*v;}}
  float result=0.;
  if(nearest<=FILL){result=(1.-smoothstep(FILL*.5,FILL,nearest))*mix(.7,1.,smoothstep(0.,.1,maxValue));}
  float g=length(gradient);vec2 dir=g>.001?gradient/g:vec2(0.);
  fragColor=vec4(result,dir*.5+.5,(maxValue>ACTIVE&&result>.02)?clamp(maxValue/.2,0.,1.):0.);
}`,
    // Blob Tracking 3/4 · persistent slots (one texel each): xy position, size, confidence.
    slots: head+`
uniform sampler2D uTexture,uPrevious;uniform float uMaxBlobSize,uPersistence,uSmoothing,uBlobCount;
bool alive(vec4 s){return s.z>.01&&s.w>.05&&s.x>=0.;}
bool collides(vec2 p,int slot,vec2 aspect,bool lower,bool higher){
  for(int j=0;j<16;j++){if(j>=int(uBlobCount))break;if(j==slot)continue;if(j<slot&&!lower)continue;if(j>slot&&!higher)continue;
    vec4 s=texelFetch(uPrevious,ivec2(j,0),0);if(!alive(s))continue;vec2 d=(p-s.xy)*aspect;if(dot(d,d)<.0049)return true;}
  return false;}
void main(){
  int slot=int(gl_FragCoord.x);
  if(slot>=int(uBlobCount)){fragColor=vec4(0.);return;}
  vec4 prev=texelFetch(uPrevious,ivec2(slot,0),0);bool was=alive(prev);
  vec2 bestPos=vec2(-1.);float bestSize=0.,bestScore=0.;
  float cols=ceil(sqrt(uBlobCount)),rows=ceil(uBlobCount/cols);
  vec2 slotCenter=vec2((mod(float(slot),cols)+.5)/cols,(floor(float(slot)/cols)+.5)/rows);float slotRadius=.5/max(cols,rows);
  vec2 aspect=vec2(max(uResolution.x/max(uResolution.y,1.),.0001),1.);
  for(int cell=0;cell<64;cell++){
    vec2 cellCenter=(vec2(float(cell%8),float(cell/8))+.5)/8.;
    float sumW=0.,bestPeak=0.;vec2 sumPos=vec2(0.),sumPos2=vec2(0.),peakPos=vec2(0.);
    for(int s=0;s<25;s++){
      vec2 p=cellCenter+(vec2(float(s%5),float(s/5))/4.-.5)/8.;
      if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)continue;
      vec4 data=texture(uTexture,p);
      if(data.r>.01){float w=data.r*(1.+data.a*.3);sumW+=w;sumPos+=p*w;sumPos2+=p*p*w;
        float score=data.r*(.5+data.a);if(score>bestPeak){bestPeak=score;peakPos=p;}}
    }
    if(sumW<.015)continue;
    vec2 c=sumPos/sumW;if(bestPeak>.2)c=mix(c,peakPos,.05);
    vec2 variance=max(sumPos2/sumW-c*c,vec2(0.));float activity=clamp(sumW/.25,0.,1.);
    if(activity<(was?.12:.2))continue;
    float size=sqrt(max(variance.x,variance.y))*mix(1.5,3.5,activity)*mix(.2,1.2,uMaxBlobSize);
    vec2 self=(c-prev.xy)*aspect;float selfSq=dot(self,self);
    if(collides(c,slot,aspect,true,false))continue;
    if(was&&selfSq>.0025)continue;
    if(!was&&collides(c,slot,aspect,false,true))continue;
    vec2 toSlot=(c-slotCenter)*aspect;float bonus=exp(-dot(toSlot,toSlot)/(slotRadius*slotRadius*2.));
    float score=sumW*activity;
    if(was)score*=exp(-sqrt(selfSq)*2.)*(.5+.5*bonus);else score*=.8+.2*bonus;
    if(score>bestScore){bestScore=score;bestPos=c;bestSize=size;}
  }
  float accept=was?mix(.06,.02,uPersistence):mix(.12,.05,uPersistence),peakAtBest=0.;vec2 texel=1./uResolution;
  for(int p=0;p<25;p++)peakAtBest=max(peakAtBest,texture(uTexture,bestPos+vec2(float(p%5)-2.,float(p/5)-2.)*texel*2.).r);
  if(bestScore>accept&&peakAtBest>.02){
    vec2 pos=was?mix(prev.xy,bestPos,mix(1.,.05,uSmoothing)):bestPos;
    fragColor=vec4(pos,was?prev.z:bestSize,clamp(max(prev.w*.8,clamp(bestScore*8.,0.,1.)),0.,1.));
  }else fragColor=vec4(-1.,-1.,0.,0.);
}`,
    // Blob Tracking 4/4 · square points, dotted loop connectors and size labels over the scene.
    marks: head+`
uniform sampler2D uTexture,uBackground,uFontAtlas;uniform vec3 uColor;
uniform float uBlobCount,uLineWidth,uFill,uMaxDistance,uLabelSize;uniform int uLineType,uLineStyle,uLabelStyle;
bool activeState(vec4 s){return s.x>=0.&&s.z>=.01&&s.w>=.1;}
float boxSDF(vec2 p,vec2 c,vec2 h){vec2 d=abs(p-c)-h;return length(max(d,0.))+min(max(d.x,d.y),0.);}
float lineSDF(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float l=dot(ba,ba);if(l<.0000001)return length(pa);return length(pa-ba*clamp(dot(pa,ba)/l,0.,1.));}
float dashedSDF(vec2 p,vec2 a,vec2 b,float dash,float gap){
  vec2 pa=p-a,ba=b-a;float l=dot(ba,ba);if(l<.0000001)return length(pa);
  float h=clamp(dot(pa,ba)/l,0.,1.);if(mod(h*sqrt(l),dash+gap)>dash)return 1.;return length(pa-ba*h);}
float strokeSDF(vec2 p,vec2 a,vec2 b){
  if(uLineStyle==1)return dashedSDF(p,a,b,.015,.01);if(uLineStyle==2)return dashedSDF(p,a,b,.004,.008);return lineSDF(p,a,b);}
float glyph(vec2 uv,vec2 pos,vec2 size,int code,float edge){
  vec2 l=(uv-pos)/size;if(l.x<0.||l.x>1.||l.y<0.||l.y>1.)return 0.;
  int index=code-32;float col=mod(float(index),8.),row=floor(float(index)/8.);
  float sdf=textureLod(uFontAtlas,vec2((col+l.x)/8.,1.-(row+1.-l.y)/8.),0.).r;
  return smoothstep(edge-.05,edge+.05,sdf);}
float label(vec2 uv,vec2 pos,vec2 size,float value){
  float spacing=size.x*.35,x=pos.x-spacing*2.5;int digits=int(clamp(value,0.,.9999)*10000.);
  float r=glyph(uv,vec2(x,pos.y),size,48,.7);r=max(r,glyph(uv,vec2(x+spacing,pos.y),size,46,.6));
  r=max(r,glyph(uv,vec2(x+spacing*2.,pos.y),size,48+digits/1000,.7));r=max(r,glyph(uv,vec2(x+spacing*3.,pos.y),size,48+(digits/100)%10,.7));
  r=max(r,glyph(uv,vec2(x+spacing*4.,pos.y),size,48+(digits/10)%10,.7));return max(r,glyph(uv,vec2(x+spacing*5.,pos.y),size,48+digits%10,.7));}
void main(){
  vec4 background=texture(uBackground,vUv);float ar=uResolution.x/uResolution.y;
  vec2 uv=vec2(vUv.x*ar,vUv.y),positions[16];int count=0;
  float point=1.,fill=1.,line=1.,text=0.,width=uLineWidth*.005,charHeight=mix(.015,.05,uLabelSize);vec2 charSize=vec2(charHeight);
  for(int i=0;i<16;i++){
    if(i>=int(uBlobCount))break;vec4 s=texelFetch(uTexture,ivec2(i,0),0);if(!activeState(s))continue;
    vec2 c=vec2(s.x*ar,s.y);positions[count++]=c;
    float d=boxSDF(uv,c,vec2(.005));point=min(point,abs(d));fill=min(fill,d);
    if(uLabelStyle==3){float half_=s.z*.5;vec2 at=vec2(c.x-half_+charSize.x*.4+charSize.x,c.y-half_+charSize.y*.4);text=max(text,label(uv,at,charSize,clamp(half_*4.,0.,1.)));}
  }
  if(count==0){fragColor=background;return;}
  if(uLineType==4&&count>1){
    float pad=max(width*1.5,.001);
    for(int i=0;i<16;i++){if(i>=count)break;vec2 a=positions[i],b=positions[(i+1)%count],d=a-b;
      if(dot(d,d)>uMaxDistance*uMaxDistance)continue;
      if(any(lessThan(uv,min(a,b)-pad))||any(greaterThan(uv,max(a,b)+pad)))continue;
      line=min(line,strokeSDF(uv,a,b));}
  }
  float result=max(max(1.-smoothstep(width*.5,width*1.5,point),uLineType!=2?1.-smoothstep(width*.5,width*1.5,line):0.),max(fill<0.?uFill:0.,text));
  fragColor=vec4(mix(background.rgb,uColor,result),background.a);
}`,
    // Outline · Sobel edges on luminance, overlay-blended back at 67%.
    outline: head+`
uniform sampler2D uTexture;uniform vec2 uArtboard;uniform vec3 uColor;uniform float uThickness,uThreshold,uSoftness,uIntensity,uMix;
float ign(vec2 st){return fract(52.9829189*fract(dot(st,vec2(.06711056,.00583715))));}
float lumaAt(vec2 uv){return luma(texture(uTexture,uv).rgb);}
vec3 overlay(vec3 s,vec3 d){return vec3(d.x<=.5?2.*s.x*d.x:1.-2.*(1.-d.x)*(1.-s.x),d.y<=.5?2.*s.y*d.y:1.-2.*(1.-d.y)*(1.-s.y),d.z<=.5?2.*s.z*d.z:1.-2.*(1.-d.z)*(1.-s.z));}
void main(){
  vec2 uv=vUv,art=max(min(uResolution,uArtboard),vec2(1.)),px=(1./art)*max(uThickness*4.,.001)*mix(1.,ign(gl_FragCoord.xy),.1);
  float tl=lumaAt(uv+px*vec2(-1,-1)),t=lumaAt(uv+px*vec2(0,-1)),tr=lumaAt(uv+px*vec2(1,-1)),l=lumaAt(uv+px*vec2(-1,0));
  float r=lumaAt(uv+px*vec2(1,0)),bl=lumaAt(uv+px*vec2(-1,1)),b=lumaAt(uv+px*vec2(0,1)),br=lumaAt(uv+px*vec2(1,1));
  float edge=length(vec2(-tl-2.*l-bl+tr+2.*r+br,-tl-2.*t-tr+bl+2.*b+br)),soft=max(uSoftness*.5,.001);
  edge=smoothstep(uThreshold-soft,uThreshold+soft,edge)*uIntensity*2.;
  vec4 sceneColor=texture(uTexture,uv);
  fragColor=layerMix(vec4(overlay(uColor*edge,sceneColor.rgb),1.),sceneColor,uMix);
}`
  };

  // Locally generated assets replace the editor's remote blue-noise PNG and font atlas.
  function assets(){
    const cache = window.__libraryDataMosaicAssets;
    if (cache) return cache;
    // Toroidal void-and-cluster ranks, 64×64, deterministic seed.
    const size = 64, n = size*size, sigma = 1.9, reach = 7, kernel = [];
    for (let dy=-reach; dy<=reach; dy++) for (let dx=-reach; dx<=reach; dx++) kernel.push(dx, dy, Math.exp(-(dx*dx+dy*dy)/(2*sigma*sigma)));
    const energy = new Float64Array(n), on = new Uint8Array(n), rank = new Int32Array(n);
    const splat = (i, s) => { const x=i%size, y=(i/size)|0; for (let k=0; k<kernel.length; k+=3) energy[((y+kernel[k+1]+size)%size)*size+(x+kernel[k]+size)%size] += s*kernel[k+2]; };
    const pick = (state, sign) => { let best=-1, value=Infinity; for (let i=0; i<n; i++) if (on[i]===state && sign*energy[i]<value) { value=sign*energy[i]; best=i; } return best; };
    let seed = 0x31ab, ones = 0;
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    while (ones < n*.1) { const i = Math.floor(random()*n); if (!on[i]) { on[i]=1; splat(i,1); ones++; } }
    for (let guard=0; guard<n; guard++) { const tight=pick(1,-1); on[tight]=0; splat(tight,-1); const empty=pick(0,1); on[empty]=1; splat(empty,1); if (empty===tight) break; }
    const pattern = on.slice(), patternEnergy = energy.slice();
    for (let r=ones-1; r>=0; r--) { const tight=pick(1,-1); on[tight]=0; splat(tight,-1); rank[tight]=r; }
    on.set(pattern); energy.set(patternEnergy);
    for (let r=ones; r<n; r++) { const empty=pick(0,1); on[empty]=1; splat(empty,1); rank[empty]=r; }
    const blueNoise = Uint8Array.from(rank, value => Math.floor(value*256/n));
    // Signed-distance digits in the editor's 8×8 ASCII(32–95) layout: 0.5 on the glyph edge, 0 → 1 across ±4 atlas px,
    // so the shader's 0.7 (digits) / 0.6 (punctuation) thresholds only thin the strokes and empty space stays dark.
    const cell = 64, side = cell*8, glyphs = document.createElement('canvas'); glyphs.width = glyphs.height = side;
    const g = glyphs.getContext('2d', {willReadFrequently:true});
    g.fillStyle = '#000'; g.fillRect(0,0,side,side); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '700 34px ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';
    const chars = '0123456789,.', atlas = new Uint8Array(side*side);
    // A 3px outline keeps strokes legible after the 0.7 threshold thins them; each glyph stays within the 0.35-cell advance.
    g.strokeStyle = '#fff'; g.lineWidth = 3; g.lineJoin = 'round';
    chars.split('').forEach(ch => { const i=ch.charCodeAt(0)-32, x=(i%8)*cell+cell/2, y=(i>>3)*cell+cell/2+2; g.fillText(ch, x, y); g.strokeText(ch, x, y); });
    const drawn = g.getImageData(0,0,side,side).data, range = 4, spread = range+1;
    chars.split('').forEach(ch => {
      const i = ch.charCodeAt(0)-32, ox = (i%8)*cell, oy = (i>>3)*cell, inside = (x,y) => drawn[((oy+y)*side+ox+x)*4] > 127;
      for (let y=0; y<cell; y++) for (let x=0; x<cell; x++) {
        const self = inside(x,y); let nearest = spread;
        for (let dy=-spread; dy<=spread; dy++) for (let dx=-spread; dx<=spread; dx++) {
          const sx=x+dx, sy=y+dy; if (sx<0||sy<0||sx>=cell||sy>=cell) { if (self) nearest=Math.min(nearest,Math.hypot(dx,dy)); continue; }
          if (inside(sx,sy)!==self) nearest = Math.min(nearest, Math.hypot(dx,dy));
        }
        const distance = (nearest-.5)*(self?1:-1);
        atlas[(oy+y)*side+ox+x] = Math.round(Math.max(0,Math.min(1,.5+distance/(2*range)))*255);
      }
    });
    return window.__libraryDataMosaicAssets = {blueNoise, noiseSize:size, atlas, atlasSize:side};
  }

  function listen(target,type,handler,opts){ target.addEventListener(type,handler,opts); listeners.push(()=>target.removeEventListener(type,handler,opts)); }
  function fallback(message){
    root.dataset.renderer='unavailable';
    let node=root.querySelector('.mosaic-fallback');
    if(!node){node=document.createElement('p');node.className='mosaic-fallback';node.setAttribute('role','status');root.append(node);}
    node.textContent=message;
  }
  function texture(width,height,format,type,internal,filter,data=null){
    const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texImage2D(gl.TEXTURE_2D,0,internal,width,height,0,format,type,data);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    return t;
  }
  function renderTarget(width,height,kind){
    const float=kind!=='color'&&floatTargets;
    const tex=float?texture(width,height,gl.RGBA,gl.FLOAT,kind==='state'?gl.RGBA32F:gl.RGBA16F,kind==='state'?gl.NEAREST:gl.LINEAR)
      :texture(width,height,gl.RGBA,gl.UNSIGNED_BYTE,gl.RGBA8,kind==='state'?gl.NEAREST:gl.LINEAR);
    const fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    return {tex,fbo,width,height};
  }
  function dropTargets(){
    Object.values(targets).flat().forEach(t=>{if(t){gl.deleteFramebuffer(t.fbo);gl.deleteTexture(t.tex);}});targets={};sizeKey='';
  }
  function release(){
    if(!gl)return;dropTargets();
    Object.values(textures).forEach(t=>gl.deleteTexture(t));textures={};
    Object.values(programs).forEach(p=>gl.deleteProgram(p.program));programs={};
    if(buffer)gl.deleteBuffer(buffer);if(vao)gl.deleteVertexArray(vao);buffer=vao=null;
  }
  function setup(){
    gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:true,premultipliedAlpha:false});
    if(!gl){fallback('当前浏览器不支持 WebGL2，无法显示数据马赛克。');return;}
    try{
      floatTargets=!!gl.getExtension('EXT_color_buffer_float');
      const compile=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const log=gl.getShaderInfoLog(s);gl.deleteShader(s);throw new Error(log);}return s;};
      const vs=compile(gl.VERTEX_SHADER,vertex);
      Object.entries(shaders).forEach(([name,source])=>{
        const fs=compile(gl.FRAGMENT_SHADER,source),program=gl.createProgram();
        gl.attachShader(program,vs);gl.attachShader(program,fs);gl.bindAttribLocation(program,0,'position');gl.linkProgram(program);gl.deleteShader(fs);
        if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(name+': '+gl.getProgramInfoLog(program));
        programs[name]={program,uniforms:{}};
      });
      gl.deleteShader(vs);
      vao=gl.createVertexArray();gl.bindVertexArray(vao);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
      const a=assets();gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
      textures.blueNoise=texture(a.noiseSize,a.noiseSize,gl.RED,gl.UNSIGNED_BYTE,gl.R8,gl.NEAREST,a.blueNoise);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
      textures.font=texture(a.atlasSize,a.atlasSize,gl.RED,gl.UNSIGNED_BYTE,gl.R8,gl.LINEAR,a.atlas);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
      tracking=floatTargets;root.querySelector('.mosaic-fallback')?.remove();root.dataset.renderer='WebGL';root.dataset.tracking=String(tracking);
    }catch(error){release();gl=null;fallback('WebGL 着色器初始化失败。');console.error('Data Mosaic:',error);}
  }
  function ensureTargets(w,h,cssW,cssH){
    const qw=Math.max(1,Math.round(cssW*.25)),qh=Math.max(1,Math.round(cssH*.25)),key=[w,h,qw,qh].join();
    if(key===sizeKey)return;dropTargets();sizeKey=key;
    targets.layers=[renderTarget(w,h,'color'),renderTarget(w,h,'color')];
    if(tracking){targets.mask=[renderTarget(qw,qh,'field'),renderTarget(qw,qh,'field')];targets.peak=[renderTarget(qw,qh,'field')];targets.state=[renderTarget(16,1,'state'),renderTarget(16,1,'state')];}
  }
  function clearTracking(){
    if(!gl||!tracking||!targets.mask)return;
    [...targets.mask,...targets.state].forEach(t=>{gl.bindFramebuffer(gl.FRAMEBUFFER,t.fbo);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);});
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  }
  function pass(name,output,values,inputs={}){
    const p=programs[name],loc=key=>key in p.uniforms?p.uniforms[key]:(p.uniforms[key]=gl.getUniformLocation(p.program,key));
    gl.useProgram(p.program);gl.bindFramebuffer(gl.FRAMEBUFFER,output?output.fbo:null);
    gl.viewport(0,0,output?output.width:canvas.width,output?output.height:canvas.height);
    Object.entries(inputs).forEach(([key,tex],unit)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(loc(key),unit);});
    Object.entries(values).forEach(([key,value])=>{
      const l=loc(key);if(l===null)return;
      if(typeof value==='number')gl.uniform1f(l,value);
      else if(value.int!==undefined)gl.uniform1i(l,value.int);
      else if(value.length===2)gl.uniform2fv(l,value);else gl.uniform3fv(l,value);
    });
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  const rgb=value=>[1,3,5].map(i=>parseInt(value.slice(i,i+2),16)/255);
  function draw(){
    if(disposed||lost||!gl||!programs.noise)return;
    const rect=root.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
    const cssW=Math.max(1,rect.width),cssH=Math.max(1,rect.height),w=Math.max(1,Math.round(cssW*dpr)),h=Math.max(1,Math.round(cssH*dpr));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    ensureTargets(w,h,cssW,cssH);
    // Unicorn Studio advances each layer's uTime by its speed once per 60fps frame; the first frame is already 1×speed.
    const frames=1+clock*60,res=[cssW,cssH],art=[cssW,cssH],[A,B]=targets.layers,c=config,n=scene.noise;
    pass('noise',A,{uResolution:res,uBackground:rgb(c.background),uColor1:rgb(c.color),uColor2:[0,0,0],uPos:n.pos,
      uTime:frames*c.noiseSpeed/100,uScale:c.noiseScale/100,uDrift:c.noiseDrift/100,uDirection:n.skew,uAngle:n.angle,
      uThreshold:c.threshold/100,uTurbulence:n.amplitude,uChroma:n.chroma,uPhase:n.phase});
    pass('circle',B,{uResolution:res,uColor:rgb(c.glow),uPos:[.5,.5],uMousePos:mouse,uRadius:c.glowRadius/100,uFalloff:scene.circle.falloff,
      uMix:c.glowMix/100,uSkew:scene.circle.skew,uAngle:scene.circle.angle,uTrackMouse:1},{uTexture:A.tex});
    pass('mondrian',A,{uResolution:res,uArtboard:art,uPos:scene.mondrian.pos,uAmount:c.mondrianAmount/100,uFalloff:c.mondrianCurve/100,
      uAngle:scene.mondrian.angle,uTime:frames*c.mondrianSpeed/100,uStrength:scene.mondrian.strength},{uTexture:B.tex});
    pass('dither',B,{uResolution:res,uArtboard:art,uAmount:c.ditherMix/100,uDither:scene.dither.threshold,uTime:frames*c.ditherSpeed/100},{uTexture:A.tex,uBlueNoise:textures.blueNoise});
    pass('vignette',A,{uResolution:res,uColor:rgb(c.background),uPos:[.51,1-c.bandPosition/100],uRadius:c.bandRadius/100,
      uFalloff:scene.vignette.falloff,uMix:scene.vignette.mix,uSkew:scene.vignette.skew},{uTexture:B.tex});
    let finalLayer=A;
    if(tracking&&c.blobCount>0){
      const b=scene.blob,prevMask=targets.mask[maskIndex],mask=targets.mask[1-maskIndex],prevState=targets.state[stateIndex],state=targets.state[1-stateIndex];
      pass('mask',mask,{uResolution:res,uThresholdMin:c.blobThreshold/100,uPersistence:b.persistence},{uTexture:A.tex,uPrevious:prevMask.tex});
      pass('peak',targets.peak[0],{uResolution:res},{uTexture:mask.tex});
      pass('slots',state,{uResolution:res,uMaxBlobSize:b.size,uPersistence:b.persistence,uSmoothing:b.smoothing,uBlobCount:c.blobCount},{uTexture:targets.peak[0].tex,uPrevious:prevState.tex});
      pass('marks',B,{uResolution:res,uColor:rgb(c.highlight),uBlobCount:c.blobCount,uLineWidth:b.lineWidth,uFill:b.fill,uMaxDistance:c.connectionDistance/100,
        uLabelSize:b.labelScale,uLineType:{int:c.connections?4:2},uLineStyle:{int:b.lineStyle},uLabelStyle:{int:c.labels?3:0}},{uTexture:state.tex,uBackground:A.tex,uFontAtlas:textures.font});
      maskIndex=1-maskIndex;stateIndex=1-stateIndex;finalLayer=B;
    }
    const o=scene.outline;
    pass('outline',null,{uResolution:res,uArtboard:art,uColor:rgb(c.outline),uThickness:c.outlineThickness/100,uThreshold:o.threshold,
      uSoftness:o.softness,uIntensity:o.intensity,uMix:c.outlineOpacity/100},{uTexture:finalLayer.tex});
    const running=isRunning();
    root.dataset.motion=active?(media.matches?'reduced':'active'):(running?'running':'idle');
    root.dataset.running=String(running);root.dataset.paused=String(paused);root.dataset.visible=String(visible);root.dataset.reduced=String(media.matches);
    root.dataset.time=clock.toFixed(4);root.dataset.frame=String(++frame);
  }
  const isRunning=()=>!paused&&config.autoplay&&visible&&!document.hidden&&!media.matches&&config.speed>0;
  function follow(){
    // Circle "Track mouse 100%, Momentum 100%": two halvings per frame → 1/8 of the remaining distance.
    if(!moved)return false;const dx=target[0]-mouse[0],dy=target[1]-mouse[1];
    if(Math.abs(dx)<.0005&&Math.abs(dy)<.0005){mouse=[...target];return false;}
    mouse=[mouse[0]+dx/8,mouse[1]+dy/8];return true;
  }
  function tick(now){
    raf=0;if(disposed||lost||!gl||document.hidden||!visible)return;
    if(now-lastRender<15.5){raf=requestAnimationFrame(tick);return;}
    const dt=Math.min(.05,(now-last)/1000);last=lastRender=now;
    const running=isRunning(),animate=running||(active&&!media.matches&&config.speed>0);
    if(animate)clock+=dt*config.speed/100;
    const following=follow();
    if(animate||following){draw();raf=requestAnimationFrame(tick);}
  }
  function wake(){
    visible=onScreen();
    if(disposed||lost||!gl||document.hidden||!visible)return;
    if(media.matches){cancelAnimationFrame(raf);raf=0;mouse=[...target];draw();return;}
    if(!raf){last=performance.now();lastRender=0;raf=requestAnimationFrame(tick);}
  }
  function onScreen(){
    const rect=root.getBoundingClientRect();
    return root.isConnected&&rect.width>0&&rect.height>0&&rect.bottom>0&&rect.right>0&&rect.top<innerHeight&&rect.left<innerWidth;
  }
  function point(event){
    const rect=root.getBoundingClientRect();
    target=[Math.max(0,Math.min(1,(event.clientX-rect.left)/Math.max(1,rect.width))),Math.max(0,Math.min(1,1-(event.clientY-rect.top)/Math.max(1,rect.height)))];
    if(!moved){moved=true;mouse=[...target];}
    if(config.autoplay)paused=false;active=true;wake();
  }
  function restoreInitial(){clock=0;moved=false;mouse=[.5,.5];target=[.5,.5];clearTracking();}
  function leave(){
    active=false;
    // Hover-only mode (cover, or 持续运动 off): leaving returns to the exact first frame.
    if(!config.autoplay||paused){cancelAnimationFrame(raf);raf=0;restoreInitial();draw();return;}
    wake();
  }
  function releaseTouch(){const id=touchId;touchId=null;if(id!==null&&root.hasPointerCapture(id))root.releasePointerCapture(id);}
  function reset(){releaseTouch();active=false;paused=true;cancelAnimationFrame(raf);raf=0;restoreInitial();draw();}
  function replay(){if(disposed)return;releaseTouch();active=false;restoreInitial();paused=false;draw();wake();}
  function play(){if(disposed)return;paused=false;wake();}
  function pause(){if(disposed)return;paused=true;cancelAnimationFrame(raf);raf=0;draw();}
  function update(patch={}){
    if(disposed)return;
    Object.entries(patch).forEach(([key,value])=>{
      if(limits[key]&&Number.isFinite(value))config[key]=Math.max(limits[key][0],Math.min(limits[key][1],value));
      else if(colorKeys.includes(key)&&/^#[\da-f]{6}$/i.test(value))config[key]=value.toLowerCase();
      else if(flagKeys.includes(key)&&typeof value==='boolean')config[key]=value;
    });
    if(typeof patch.autoplay==='boolean')paused=!patch.autoplay;
    root.style.setProperty('--mosaic-background',config.background);draw();wake();
  }
  function trackers(){
    if(!gl||!tracking||!targets.state)return [];
    const data=new Float32Array(64),rect=root.getBoundingClientRect();
    gl.bindFramebuffer(gl.FRAMEBUFFER,targets.state[stateIndex].fbo);gl.readPixels(0,0,16,1,gl.RGBA,gl.FLOAT,data);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    const list=[];for(let i=0;i<Math.min(16,config.blobCount);i++){const [x,y,size,confidence]=data.slice(i*4,i*4+4);
      if(x>=0&&size>=.01&&confidence>=.1)list.push({id:i,x:x*rect.width,y:(1-y)*rect.height,u:x,v:y,size,label:Math.min(.9999,size*2),confidence});}
    return list;
  }
  listen(root,'pointerenter',event=>{if(event.pointerType==='mouse')point(event);});
  listen(root,'pointermove',event=>{if(event.pointerType==='mouse'||event.pointerId===touchId)point(event);});
  listen(root,'pointerdown',event=>{if(event.button!==0)return;if(event.pointerType!=='mouse'){touchId=event.pointerId;root.setPointerCapture(touchId);}point(event);});
  listen(root,'pointerleave',()=>{if(touchId===null)leave();});
  listen(root,'pointerup',event=>{if(event.pointerId===touchId){releaseTouch();leave();}});
  listen(root,'pointercancel',()=>{releaseTouch();leave();});listen(root,'lostpointercapture',()=>{if(touchId!==null){touchId=null;leave();}});
  listen(window,'blur',()=>{if(active)leave();});listen(window,'pagehide',pause);
  listen(media,'change',()=>{cancelAnimationFrame(raf);raf=0;draw();wake();});
  listen(document,'visibilitychange',()=>{cancelAnimationFrame(raf);raf=0;if(!document.hidden){draw();wake();}});
  listen(canvas,'webglcontextlost',event=>{event.preventDefault();lost=true;cancelAnimationFrame(raf);raf=0;programs={};textures={};targets={};sizeKey='';fallback('WebGL 上下文已丢失，等待恢复。');});
  listen(canvas,'webglcontextrestored',()=>{if(disposed)return;lost=false;setup();restoreInitial();draw();wake();});
  const resize=new ResizeObserver(()=>{draw();wake();});resize.observe(root);
  const viewport=new IntersectionObserver(()=>{visible=onScreen();if(visible){draw();wake();}else{cancelAnimationFrame(raf);raf=0;}});viewport.observe(root);
  function destroy(){
    if(disposed)return;cancelAnimationFrame(raf);raf=0;releaseTouch();disposed=true;resize.disconnect();viewport.disconnect();listeners.splice(0).forEach(remove=>remove());
    release();gl?.getExtension('WEBGL_lose_context')?.loseContext();gl=null;canvas.remove();root.querySelector('.mosaic-fallback')?.remove();
    if(originalTab===null)root.removeAttribute('tabindex');else root.setAttribute('tabindex',originalTab);
    root.dataset.motion='destroyed';if(root.libraryComponent===api)delete root.libraryComponent;
  }
  const api={update,reset,replay,play,pause,destroy,getConfig:()=>({...config}),getTrackers:trackers,getScene:()=>JSON.parse(JSON.stringify(scene))};
  setup();update(options);root.libraryComponent=api;
  return api;
};
