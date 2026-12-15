/* Paper Wind Tunnel: WebGL2 layer stack rebuilt from the Unicorn Studio scene "IN FOCUS"
   (Background → Paper Wind Tunnel → Chromatic abb. → 2D SDF Viewport); the scene's text layer is omitted. */
window.mountPaperWindTunnel = function mountPaperWindTunnel(root, options = {}, images = []) {
  root.libraryComponent?.destroy();
  const defaults = {
    background:'#ffffff', backColor:'#ffffff',
    speed:50, cardCount:16, cardSize:82, radius:75, scatter:64, depth:55, flySpeed:40, swirl:41, fan:100,
    windStrength:45, windScale:40, gustSpeed:50, tumble:45, bend:72, flutter:35, shading:73,
    trackMouse:100, pushStrength:60, trailRadius:33, trailDecay:66, mouseDepth:50,
    aberration:78, aberrationRadius:69, refraction:60, dispersion:50,
    autoplay:true
  };
  const limits = {
    speed:[0,100], cardCount:[8,24], cardSize:[0,100], radius:[0,100], scatter:[0,100], depth:[0,100], flySpeed:[0,100],
    swirl:[0,100], fan:[0,100], windStrength:[0,100], windScale:[0,100], gustSpeed:[0,100], tumble:[0,100], bend:[0,100],
    flutter:[0,100], shading:[0,100], trackMouse:[0,100], pushStrength:[0,100], trailRadius:[0,100], trailDecay:[0,100],
    mouseDepth:[0,100], aberration:[0,100], aberrationRadius:[0,100], refraction:[0,100], dispersion:[0,100]
  };
  const colorKeys = ['background','backColor'], flagKeys = ['autoplay'];
  // Scene values that the workbench does not expose; all read from the original layers.
  const scene = {
    tunnel:{pos:[.5,.5], axis:[0,.0019098593171025691,0]},
    aberration:{pos:[.5,.5], direction:'radial', colorMode:'blue/green', blend:true, easing:'linear', invert:true},
    viewport:{shape:'viewport', scale:1, curvature:0, magnify:0, mix:0, showBg:true}
  };
  let config = {...defaults}, disposed=false, lost=false, raf=0, clock=0, last=0, lastRender=0, frame=0, stepClock=0;
  let paused=false, visible=true, active=false, touchId=null;
  let mouse=[.5,.5], stepMouse=[.5,.5];
  const originalTab = root.getAttribute('tabindex'); root.tabIndex = 0;
  const media = matchMedia('(prefers-reduced-motion: reduce)'), listeners = [];
  const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden','true'); root.append(canvas);
  let gl, programs = {}, textures = {}, targets = {}, buffers = {}, sizeKey = '', trail = false, trailIndex = 0, loaded = 0;

  const quadVertex = `#version 300 es
in vec2 position;out vec2 vTextureCoord;
void main(){vTextureCoord=position*.5+.5;gl_Position=vec4(position,0.,1.);}`;

  // Paper Cards pass: the original custom vertex shader, unchanged apart from the vertex source.
  const paperVertex = `#version 300 es
precision highp float;
precision highp int;
in vec3 aVertexPosition;
uniform vec2 uResolution;uniform float uTime;uniform sampler2D uPingPongTexture;
uniform sampler2D uImage0;uniform sampler2D uImage1;uniform sampler2D uImage2;uniform sampler2D uImage3;
uniform sampler2D uImage4;uniform sampler2D uImage5;uniform sampler2D uImage6;uniform sampler2D uImage7;
uniform vec2 uPos;uniform vec3 uAxis;uniform float uScale;uniform float uCardCount;uniform float uRadius;uniform float uScatter;
uniform float uDepth;uniform float uFlySpeed;uniform float uSwirl;uniform float uFan;uniform float uWindStrength;uniform float uWindScale;
uniform float uGustSpeed;uniform float uTumble;uniform float uBend;uniform float uFlutter;uniform float uMouseDepth;uniform float uPushStrength;uniform float uTrackMouse;
out vec2 vUv;out vec3 vNormal;out vec3 vView;out vec2 vFade;flat out int vImage;
const int GRID = 10;const float PI = 3.14159265;const float TAU = 6.28318531;const float FOCAL = 1.7;
float hash11(float n){return fract(sin(n*127.1+311.7)*43758.5453);}
float hash31(vec3 p){p=fract(p*0.3183099+0.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float valueNoise(vec3 p){
  vec3 i=floor(p);vec3 f=p-i;vec3 u=f*f*(3.0-2.0*f);
  float a=hash31(i);float b=hash31(i+vec3(1.0,0.0,0.0));float c=hash31(i+vec3(0.0,1.0,0.0));float d=hash31(i+vec3(1.0,1.0,0.0));
  float e=hash31(i+vec3(0.0,0.0,1.0));float g=hash31(i+vec3(1.0,0.0,1.0));float h=hash31(i+vec3(0.0,1.0,1.0));float k=hash31(i+vec3(1.0,1.0,1.0));
  float lower=mix(mix(a,b,u.x),mix(c,d,u.x),u.y);float upper=mix(mix(e,g,u.x),mix(h,k,u.x),u.y);
  return mix(lower,upper,u.z)*2.0-1.0;
}
vec3 noiseVec(vec3 p){return vec3(valueNoise(p),valueNoise(p+vec3(31.4,17.9,5.3)),valueNoise(p+vec3(-12.7,44.1,23.9)));}
vec3 turbulence(vec3 p){return noiseVec(p)+0.5*noiseVec(p*2.07+vec3(11.3,7.1,3.7));}
mat3 rotX(float a){float s=sin(a);float c=cos(a);return mat3(1.0,0.0,0.0,0.0,c,s,0.0,-s,c);}
mat3 rotY(float a){float s=sin(a);float c=cos(a);return mat3(c,0.0,-s,0.0,1.0,0.0,s,0.0,c);}
mat3 rotZ(float a){float s=sin(a);float c=cos(a);return mat3(c,s,0.0,-s,c,0.0,0.0,0.0,1.0);}
vec2 imageSize(int id){
  if(id==0)return vec2(textureSize(uImage0,0));if(id==1)return vec2(textureSize(uImage1,0));
  if(id==2)return vec2(textureSize(uImage2,0));if(id==3)return vec2(textureSize(uImage3,0));
  if(id==4)return vec2(textureSize(uImage4,0));if(id==5)return vec2(textureSize(uImage5,0));
  if(id==6)return vec2(textureSize(uImage6,0));return vec2(textureSize(uImage7,0));
}
void main(){
  int quad=gl_VertexID/6;int corner=gl_VertexID-quad*6;int card=quad/(GRID*GRID);int cell=quad-card*GRID*GRID;
  int cellY=cell/GRID;int cellX=cell-cellY*GRID;
  float cornerU=(corner==1||corner==4||corner==5)?1.0:0.0;float cornerV=(corner==2||corner==3||corner==5)?1.0:0.0;
  vec2 uv=(vec2(float(cellX),float(cellY))+vec2(cornerU,cornerV))/float(GRID);
  int imageId=card-(card/8)*8;
  vUv=uv;vImage=imageId;vNormal=vec3(0.0,0.0,1.0);vView=vec3(0.0,0.0,1.0);vFade=vec2(0.0);
  float count=floor(uCardCount+0.5);
  if(float(card)>=count){gl_Position=vec4(2.0,2.0,2.0+aVertexPosition.z,1.0);return;}
  float time=uTime*0.01;float aspect=uResolution.x/max(uResolution.y,1.0);float fi=float(card);
  // Each card loops from far to near; a new cycle re-rolls its offset around the ring.
  float travel=time*mix(0.08,0.8,uFlySpeed)+(fi+hash11(fi)*0.6)/count;
  float cycle=floor(travel);float t=travel-cycle;float seed=fi*7.31+cycle*13.17;
  float angle=(fract(fi*0.618034)+(hash11(seed)-0.5)*uScatter*0.3)*TAU+uSwirl*t*PI*1.5;
  float ringRadius=mix(1.0,5.0,uRadius);
  float radius=ringRadius*(1.0+(hash11(seed+1.7)-0.5)*uScatter*0.9);
  float nearZ=max(ringRadius*0.7,0.4);float farZ=nearZ*mix(3.0,20.0,uDepth);
  float depth=max(farZ*pow(nearZ/farZ,t),0.2);
  vec3 base=vec3(cos(angle)*radius*mix(1.0,aspect,0.6),sin(angle)*radius,depth*-1.0);
  vec3 rotAngles=uAxis*6.28318530718;
  mat3 tunnelRot=rotZ(rotAngles.z)*rotY(rotAngles.y)*rotX(rotAngles.x);
  float pivotZ=max(nearZ*2.2,1.5);vec3 pivot=vec3(0.0,0.0,-pivotZ);
  base=pivot+tunnelRot*(base-pivot);
  float cardSize=mix(0.4,2.4,uScale);
  vec2 texSize=max(imageSize(imageId),vec2(1.0));float imageAspect=sqrt(texSize.x/texSize.y);
  vec2 q=(uv-0.5)*cardSize*vec2(imageAspect,1.0/imageAspect);
  // Cursor gusts persist in a screen-space velocity trail; sheets near the focus depth feel them most.
  vec2 screenUv=vec2(base.x*FOCAL/aspect,base.y*FOCAL)/max(abs(base.z),0.2)*0.5+uPos;
  float focusOffset=(t-uMouseDepth)*2.8;
  vec4 trail=textureLod(uPingPongTexture,screenUv,0.0)*(uTrackMouse*exp(focusOffset*focusOffset*-1.0));
  vec2 gust=trail.xy;vec2 shove=trail.zw*(uPushStrength*4.0);float gustAmount=length(gust);
  // One shared 3D wind field, stretched along the travel axis, so nearby cards ride the same gusts.
  float windFreq=mix(0.7,0.08,uWindScale);
  vec3 flow=vec3(0.37,-0.23,0.61)*time*mix(0.0,1.5,uGustSpeed);
  vec3 fieldPos=base*vec3(1.0,1.0,0.4)*windFreq+flow+vec3(shove*0.4,0.0);
  vec3 drift=turbulence(fieldPos)*uWindStrength*2.5*clamp(depth*0.3,0.4,1.0);
  drift.xy+=shove*(0.7*depth/FOCAL);drift=tunnelRot*drift;
  vec3 spin=noiseVec(fieldPos*1.3+vec3(19.1,3.3,7.7));
  float pitch=spin.x*uTumble*PI*1.2+gust.y*-0.2;float yaw=spin.y*uTumble*PI*1.2+gust.x*0.2;
  // Tilts sheets along the radial line on the diagonals but never past sideways, so photos stay upright.
  float roll=sin(angle*2.0)*uFan*-0.8+spin.z*uTumble*PI*0.6;
  mat3 cardRot=rotZ(roll)*rotY(yaw)*rotX(pitch);mat3 rot=tunnelRot*cardRot;
  // Cylindrical curl keeps the sheet's arc length, so it bends like paper instead of stretching.
  float bendNoise=valueNoise(fieldPos*0.9+vec3(-7.3,21.7,13.1));float curlNoise=valueNoise(fieldPos*1.1+vec3(5.9,-3.7,29.3));
  float bendAngle=(bendNoise+hash11(fi+4.1)*2.0)*PI;
  float curvature=(curlNoise+(hash11(fi+2.3)-0.5)*0.6)*uBend*5.0/cardSize*(1.0+gustAmount*0.3);
  float k=abs(curvature)<0.001?0.001:curvature;
  vec2 bendDir=vec2(cos(bendAngle),sin(bendAngle));vec2 bendPerp=vec2(bendDir.y*-1.0,bendDir.x);
  float arc=dot(q,bendDir)*k;
  vec3 local=vec3(bendDir*(sin(arc)/k)+bendPerp*dot(q,bendPerp),(1.0-cos(arc))/k);
  vec3 localNormal=vec3(bendDir*(sin(arc)*-1.0),cos(arc));
  vec3 center=base+drift;vec3 flatPos=center+rot*vec3(q,0.0);
  float flutterFreq=2.2/cardSize;vec3 flutterFlow=vec3(0.0,0.0,time*mix(0.5,5.0,uGustSpeed));float eps=cardSize*0.08;
  float f0=valueNoise(flatPos*flutterFreq+flutterFlow);
  float fx=valueNoise((flatPos+rot[0]*eps)*flutterFreq+flutterFlow);
  float fy=valueNoise((flatPos+rot[1]*eps)*flutterFreq+flutterFlow);
  float flutterAmp=uFlutter*cardSize*0.3*smoothstep(0.1,0.7,length(uv-0.5))*(1.0+gustAmount*0.5);
  local+=localNormal*(f0*flutterAmp);
  localNormal=normalize(localNormal-vec3(vec2(fx-f0,fy-f0)*(flutterAmp/eps),0.0));
  vec3 world=center+rot*local;
  vNormal=rot*localNormal;vView=world*-1.0;
  vFade=vec2(smoothstep(0.0,0.1,t),1.0-smoothstep(0.86,0.97,t));
  float clipNear=0.05;float clipFar=120.0;
  vec4 clip=vec4(world.x*FOCAL/aspect,world.y*FOCAL,(world.z*(clipFar+clipNear)+2.0*clipFar*clipNear)/(clipNear-clipFar),world.z*-1.0);
  clip.xy+=(uPos-0.5)*2.0*clip.w;clip.z+=aVertexPosition.z*clip.w;gl_Position=clip;
}`;
  const paperFragment = `#version 300 es
precision highp float;
precision highp int;
in vec2 vUv;in vec3 vNormal;in vec3 vView;in vec2 vFade;flat in int vImage;
uniform sampler2D uImage0;uniform sampler2D uImage1;uniform sampler2D uImage2;uniform sampler2D uImage3;
uniform sampler2D uImage4;uniform sampler2D uImage5;uniform sampler2D uImage6;uniform sampler2D uImage7;
uniform float uShading;uniform vec3 uBackColor;
out vec4 fragColor;
float ign(vec2 st){return fract(52.9829189*fract(dot(st,vec2(0.06711056,0.00583715))));}
vec3 sampleImage(int id,vec2 uv,vec2 dx,vec2 dy){
  if(id==0)return textureGrad(uImage0,uv,dx,dy).rgb;if(id==1)return textureGrad(uImage1,uv,dx,dy).rgb;
  if(id==2)return textureGrad(uImage2,uv,dx,dy).rgb;if(id==3)return textureGrad(uImage3,uv,dx,dy).rgb;
  if(id==4)return textureGrad(uImage4,uv,dx,dy).rgb;if(id==5)return textureGrad(uImage5,uv,dx,dy).rgb;
  if(id==6)return textureGrad(uImage6,uv,dx,dy).rgb;return textureGrad(uImage7,uv,dx,dy).rgb;
}
void main(){
  vec2 dx=dFdx(vUv);vec2 dy=dFdy(vUv);
  // Dithered near fade stays correct under depth testing without sorting the cards.
  if(vFade.y<ign(gl_FragCoord.xy))discard;
  vec2 footprint=max(abs(dx)+abs(dy),vec2(0.00001));vec2 edgeDist=min(vUv,1.0-vUv)/footprint;
  float coverage=clamp(min(edgeDist.x,edgeDist.y)+0.25,0.0,1.0);
  vec3 photo=sampleImage(vImage,vUv,dx,dy);
  vec3 normal=normalize(vNormal)*(gl_FrontFacing?1.0:-1.0);
  vec3 albedo=gl_FrontFacing?photo:uBackColor*mix(vec3(1.0),photo,0.12);
  vec3 lightDir=normalize(vec3(-0.35,0.55,0.75));vec3 viewDir=normalize(vView);
  float wrapLight=dot(normal,lightDir)*0.5+0.5;
  float shade=mix(1.0,0.45+0.6*wrapLight,uShading);
  float sheen=pow(max(dot(reflect(lightDir*-1.0,normal),viewDir),0.0),16.0)*0.12*uShading;
  vec3 color=albedo*shade+sheen;float alpha=coverage*vFade.x;
  fragColor=vec4(color*alpha,alpha);
}`;
  // Cursor Trail pass: persistent screen-space velocity (xy) and accumulated push (zw), 128×80 half float.
  const trailFragment = `#version 300 es
precision highp float;
in vec2 vTextureCoord;
uniform sampler2D uPingPongTexture;uniform vec2 uResolution;uniform vec2 uMousePos;uniform vec2 uPreviousMousePos;
uniform float uTrailRadius;uniform float uTrailDecay;
out vec4 fragColor;
void main(){
  vec2 uv=vTextureCoord;vec2 aspectVec=vec2(uResolution.x/max(uResolution.y,1.0),1.0);
  vec2 texel=1.5/vec2(textureSize(uPingPongTexture,0));
  vec4 here=texture(uPingPongTexture,uv);vec2 src=uv-here.xy/aspectVec*0.0167;
  vec4 field=texture(uPingPongTexture,src)*0.6;
  field+=texture(uPingPongTexture,src+vec2(texel.x,0.0))*0.1;field+=texture(uPingPongTexture,src-vec2(texel.x,0.0))*0.1;
  field+=texture(uPingPongTexture,src+vec2(0.0,texel.y))*0.1;field+=texture(uPingPongTexture,src-vec2(0.0,texel.y))*0.1;
  vec2 velocity=field.xy*mix(0.94,0.99,uTrailDecay);vec2 shove=field.zw*mix(0.97,0.997,uTrailDecay);
  // The cursor only feeds a little momentum each frame, so the air builds up and lags behind it.
  vec2 a=uPreviousMousePos*aspectVec;vec2 ab=uMousePos*aspectVec-a;float len2=dot(ab,ab);
  if(len2>0.0000001){
    vec2 p=uv*aspectVec;float h=clamp(dot(p-a,ab)/len2,0.0,1.0);vec2 d=p-a-ab*h;
    float r=mix(0.08,0.6,uTrailRadius);float falloff=exp(dot(d,d)/(r*r)*-1.0);
    vec2 mouseVel=ab*60.0;float mouseSpeed=length(mouseVel);mouseVel*=mouseSpeed>8.0?8.0/mouseSpeed:1.0;
    velocity+=mouseVel*falloff*0.04;
  }
  shove+=velocity*0.0167;
  float speed=length(velocity);velocity*=speed>4.0?4.0/speed:1.0;
  float reach=length(shove);shove*=reach>1.5?1.5/reach:1.0;
  fragColor=vec4(velocity,shove);
}`;
  // Background colour under the premultiplied paper overlay (Composite pass, Normal).
  const composeFragment = `#version 300 es
precision highp float;
in vec2 vTextureCoord;
uniform sampler2D uPaper;uniform vec3 uBackground;
out vec4 fragColor;
void main(){
  vec4 paper=texture(uPaper,vTextureCoord);vec4 bg=vec4(uBackground,1.0);
  fragColor=paper+bg*(1.0-paper.a);
}`;
  // Chromatic abb.: Radial, Blue/Green, Blend on, Mix radius inverted, linear easing.
  const aberrationFragment = `#version 300 es
precision highp float;
in vec2 vTextureCoord;
uniform sampler2D uTexture;uniform float uAmount;uniform vec2 uPos;uniform vec2 uResolution;uniform float uMixRadius;
out vec4 fragColor;
const float ITERATIONS=8.0;
float ign(vec2 st){return fract(52.9829189*fract(dot(st,vec2(0.06711056,0.00583715))));}
void main(){
  vec2 uv=vTextureCoord;float aspectRatio=uResolution.x/uResolution.y;vec4 color=texture(uTexture,uv);
  float mDist=max(0.,1.-distance(uv*vec2(aspectRatio,1.),uPos*vec2(aspectRatio,1.))*4.*(1.-uMixRadius));
  mDist=max(0.,(0.5-mDist));
  vec2 dir=uv-uPos;dir=normalize(dir);
  vec2 aberrated=uAmount*dir*0.03*mDist;
  float amt=length(aberrated);vec4 left=vec4(0);vec4 right=vec4(0);vec4 center=vec4(0);
  if(amt>=0.001){
    float invSteps=1.0/ITERATIONS;float jitter=ign(gl_FragCoord.xy)-0.5;
    for(float i=0.0;i<ITERATIONS;i++){
      float t=(i+0.5+jitter)*invSteps;vec2 offsetLR=aberrated*t;vec2 offsetCenter=aberrated*(t-0.5);
      float centerWeight=1.5-abs(t-0.5)*2.0;
      left+=texture(uTexture,uv-offsetLR)*invSteps;right+=texture(uTexture,uv+offsetLR)*invSteps;
      center+=texture(uTexture,uv+offsetCenter)*invSteps*centerWeight;
    }
    color.rgb=vec3(center.r,left.g,right.b);color.a=max(max(left.a,center.a),right.a);
  }
  fragColor=color;
}`;
  // 2D SDF Shape, Viewport: the canvas border is a glass rim that bends the image toward the edge.
  const viewportFragment = `#version 300 es
precision highp float;
in vec2 vTextureCoord;
uniform sampler2D uTexture;uniform float uRefraction;uniform float uDispersion;uniform vec2 uResolution;
out vec4 fragColor;
float sdBox(vec2 p,vec2 b){vec2 q=abs(p)-b;return length(max(q,0.0))+min(max(q.x,q.y),0.0);}
vec4 refrakt(float sd,vec2 st){
  float pivot=0.0025;
  vec2 offset=mix(vec2(0),normalize(st)/(sign(sd)*max(abs(sd),pivot)),length(st));
  vec4 r=vec4(0,0,0,1);
  float rdisp=mix(0.01,0.008,uDispersion);float gdisp=0.01;float bdisp=mix(0.01,0.012,uDispersion);
  vec2 uv=vTextureCoord;
  r.r=texture(uTexture,uv+offset*(uRefraction-0.5)*rdisp).r;
  r.g=texture(uTexture,uv+offset*(uRefraction-0.5)*gdisp).g;
  r.b=texture(uTexture,uv+offset*(uRefraction-0.5)*bdisp).b;
  return vec4(r.rgb,smoothstep(0.,0.0025,-sd));
}
void main(){
  vec2 uv=vTextureCoord;vec4 bg=texture(uTexture,uv);
  vec2 st=(uv-0.5)*vec2(uResolution.x/uResolution.y,1.0)/1.2;
  // Inset by the edge fade's width, as the canvas border has nothing outside it to fade into.
  float sd=sdBox(vTextureCoord-0.5,vec2(0.5))-0.0025;float w=fwidth(sd);
  vec4 color=(refrakt(sd,st)+refrakt(sd+w*.2,st)+refrakt(sd-w*.2,st)+refrakt(sd+w*.4,st)+refrakt(sd-w*.4,st))*0.2;
  fragColor=vec4(mix(bg,color,color.a).rgb,1.0);
}`;

  function listen(target,type,handler,opts){ target.addEventListener(type,handler,opts); listeners.push(()=>target.removeEventListener(type,handler,opts)); }
  function fallback(message){
    root.dataset.renderer='unavailable';
    let node=root.querySelector('.tunnel-fallback');
    if(!node){node=document.createElement('p');node.className='tunnel-fallback';node.setAttribute('role','status');root.append(node);}
    node.textContent=message;
  }
  function compile(vertexSource,fragmentSource){
    const program=gl.createProgram();
    [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]].forEach(([type,source])=>{
      const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program,shader);gl.deleteShader(shader);
    });
    gl.bindAttribLocation(program,0,'position');gl.bindAttribLocation(program,0,'aVertexPosition');gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
    return {program,uniforms:{}};
  }
  function texture(width,height,format,data=null,filter=gl.LINEAR){
    const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
    const [internal,base,type]=format==='half'?[gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT]:[gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE];
    gl.texImage2D(gl.TEXTURE_2D,0,internal,width,height,0,base,type,data);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    return tex;
  }
  function target(width,height,format='rgba8',depth=false){
    const tex=texture(width,height,format),fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
    let rbo=null;
    if(depth){rbo=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,rbo);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,width,height);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rbo);}
    const complete=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    return {tex,fbo,rbo,width,height,complete};
  }
  function dropTarget(item){if(!item||!gl)return;gl.deleteTexture(item.tex);gl.deleteFramebuffer(item.fbo);if(item.rbo)gl.deleteRenderbuffer(item.rbo);}
  function release(){
    if(!gl)return;
    Object.values(programs).forEach(item=>gl.deleteProgram(item.program));
    Object.values(targets).flat().forEach(dropTarget);
    Object.values(textures).flat().forEach(tex=>tex&&gl.deleteTexture(tex));
    Object.values(buffers).forEach(item=>item&&(item instanceof WebGLBuffer?gl.deleteBuffer(item):gl.deleteVertexArray(item)));
    programs={};targets={};textures={};buffers={};sizeKey='';
  }
  function setup(){
    gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,premultipliedAlpha:true,preserveDrawingBuffer:true});
    if(!gl){fallback('当前浏览器不支持 WebGL2。');return;}
    try{
      programs={paper:compile(paperVertex,paperFragment),trail:compile(quadVertex,trailFragment),
        compose:compile(quadVertex,composeFragment),aberration:compile(quadVertex,aberrationFragment),viewport:compile(quadVertex,viewportFragment)};
    }catch(error){release();fallback('着色器编译失败：'+error.message);return;}
    buffers.quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffers.quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    buffers.quadVao=gl.createVertexArray();gl.bindVertexArray(buffers.quadVao);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    // 24 cards × 10×10 cells × 2 triangles; positions come from gl_VertexID, z stays 0 as in the original plane.
    buffers.cards=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffers.cards);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(24*600*3),gl.STATIC_DRAW);
    buffers.cardsVao=gl.createVertexArray();gl.bindVertexArray(buffers.cardsVao);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);
    gl.bindVertexArray(null);
    trail=Boolean(gl.getExtension('EXT_color_buffer_float'));
    if(trail){const pair=[target(128,80,'half'),target(128,80,'half')];trail=pair.every(item=>item.complete);if(trail)targets.trail=pair;else pair.forEach(dropTarget);}
    const gray=new Uint8Array([200,200,200,255]);
    textures.images=Array.from({length:8},()=>{const tex=texture(1,1,'rgba8',gray);return tex;});
    textures.empty=texture(1,1,'rgba8',new Uint8Array(4));
    root.querySelector('.tunnel-fallback')?.remove();root.dataset.renderer='WebGL';root.dataset.trail=String(trail);
    loadImages();
  }
  function loadImages(){
    loaded=0;root.dataset.images='0';
    images.slice(0,8).forEach((src,index)=>{
      const image=new Image();image.decoding='async';
      image.onload=()=>{
        if(disposed||!gl||lost)return;
        const tex=textures.images[index];gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,image);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
        gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        const aniso=gl.getExtension('EXT_texture_filter_anisotropic');if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4);
        root.dataset.images=String(++loaded);draw();
      };
      image.src=src;
    });
  }
  function resize(){
    const rect=root.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);
    const width=Math.max(2,Math.round(rect.width*dpr)),height=Math.max(2,Math.round(rect.height*dpr)),key=width+'x'+height;
    if(key===sizeKey)return;sizeKey=key;canvas.width=width;canvas.height=height;
    ['paper','scene','aberration'].forEach(name=>dropTarget(targets[name]));
    targets.paper=target(width,height,'rgba8',true);targets.scene=target(width,height);targets.aberration=target(width,height);
  }
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
  function use(name,values={},samplers={}){
    const item=programs[name];gl.useProgram(item.program);
    const location=key=>key in item.uniforms?item.uniforms[key]:(item.uniforms[key]=gl.getUniformLocation(item.program,key));
    Object.entries(values).forEach(([key,value])=>{
      const at=location(key);if(at===null)return;
      if(typeof value==='object'&&!Array.isArray(value)){gl.uniform1i(at,value.int);return;}
      if(!Array.isArray(value))gl.uniform1f(at,value);else if(value.length===2)gl.uniform2fv(at,value);else gl.uniform3fv(at,value);
    });
    let unit=0;
    Object.entries(samplers).forEach(([key,tex])=>{const at=location(key);if(at===null)return;gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(at,unit++);});
  }
  function quad(name,out,values,samplers){
    gl.bindFramebuffer(gl.FRAMEBUFFER,out?out.fbo:null);gl.viewport(0,0,out?out.width:canvas.width,out?out.height:canvas.height);
    use(name,values,samplers);gl.bindVertexArray(buffers.quadVao);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  }
  function stepTrail(){
    if(!trail)return;
    const from=targets.trail[trailIndex],to=targets.trail[1-trailIndex],res=[canvas.width,canvas.height];
    gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
    quad('trail',to,{uResolution:res,uMousePos:mouse,uPreviousMousePos:stepMouse,uTrailRadius:config.trailRadius/100,uTrailDecay:config.trailDecay/100},{uPingPongTexture:from.tex});
    trailIndex=1-trailIndex;stepMouse=[...mouse];
  }
  function clearTrail(){
    if(!trail||!gl)return;targets.trail.forEach(item=>{gl.bindFramebuffer(gl.FRAMEBUFFER,item.fbo);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);});
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  }
  function draw(){
    if(disposed||lost||!gl||!programs.paper)return;
    resize();
    const c=config,res=[canvas.width,canvas.height];
    // Paper Cards: transparent overlay, premultiplied blending, depth tested, both faces drawn.
    gl.bindFramebuffer(gl.FRAMEBUFFER,targets.paper.fbo);gl.viewport(0,0,res[0],res[1]);
    gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    const samplers={uPingPongTexture:trail?targets.trail[trailIndex].tex:textures.empty};
    textures.images.forEach((tex,index)=>{samplers['uImage'+index]=tex;});
    use('paper',{uResolution:res,uTime:clock*c.speed/100*60,uPos:scene.tunnel.pos,uAxis:scene.tunnel.axis,uScale:c.cardSize/100,uCardCount:c.cardCount,
      uRadius:c.radius/100,uScatter:c.scatter/100,uDepth:c.depth/100,uFlySpeed:c.flySpeed/100,uSwirl:c.swirl/100,uFan:c.fan/100,
      uWindStrength:c.windStrength/100,uWindScale:c.windScale/100,uGustSpeed:c.gustSpeed/100,uTumble:c.tumble/100,uBend:c.bend/100,uFlutter:c.flutter/100,
      uMouseDepth:c.mouseDepth/100,uPushStrength:c.pushStrength/100,uTrackMouse:trail?c.trackMouse/100:0,uShading:c.shading/100,uBackColor:rgb(c.backColor)},samplers);
    gl.bindVertexArray(buffers.cardsVao);gl.drawArrays(gl.TRIANGLES,0,Math.round(c.cardCount)*600);
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
    quad('compose',targets.scene,{uBackground:rgb(c.background)},{uPaper:targets.paper.tex});
    quad('aberration',targets.aberration,{uAmount:c.aberration/100,uPos:scene.aberration.pos,uResolution:res,uMixRadius:c.aberrationRadius/100},{uTexture:targets.scene.tex});
    quad('viewport',null,{uRefraction:c.refraction/100,uDispersion:c.dispersion/100,uResolution:res},{uTexture:targets.aberration.tex});
    gl.bindVertexArray(null);
    const running=isRunning();
    root.dataset.motion=active?(media.matches?'reduced':'active'):(running?'running':'idle');
    root.dataset.running=String(running);root.dataset.paused=String(paused);root.dataset.visible=String(visible);root.dataset.reduced=String(media.matches);
    root.dataset.time=clock.toFixed(4);root.dataset.frame=String(++frame);
  }
  const isRunning=()=>!paused&&config.autoplay&&visible&&!document.hidden&&!media.matches&&config.speed>0;
  function tick(now){
    raf=0;if(disposed||lost||!gl||document.hidden||!visible)return;
    if(now-lastRender<15.5){raf=requestAnimationFrame(tick);return;}
    const dt=Math.min(.05,(now-last)/1000);last=lastRender=now;
    const running=isRunning(),animate=running||(active&&!media.matches&&config.speed>0);
    if(animate)clock+=dt;
    // The trail field advances at the original 60 steps per second, independent of the display rate.
    // The air only moves while the scene does (or a pointer is on it); pausing freezes it with the sheets.
    const air=!media.matches&&trail&&(animate||active);
    if(air){stepClock=Math.min(stepClock+dt,4/60);while(stepClock>=1/60){stepTrail();stepClock-=1/60;}}
    if(animate||air){draw();raf=requestAnimationFrame(tick);}
  }
  function wake(){
    visible=onScreen();
    if(disposed||lost||!gl||document.hidden||!visible)return;
    if(media.matches){cancelAnimationFrame(raf);raf=0;draw();return;}
    if(!raf){last=performance.now();lastRender=0;raf=requestAnimationFrame(tick);}
  }
  function onScreen(){
    const rect=root.getBoundingClientRect();
    return root.isConnected&&rect.width>0&&rect.height>0&&rect.bottom>0&&rect.right>0&&rect.top<innerHeight&&rect.left<innerWidth;
  }
  function point(event,enter){
    const rect=root.getBoundingClientRect();
    mouse=[Math.max(0,Math.min(1,(event.clientX-rect.left)/Math.max(1,rect.width))),Math.max(0,Math.min(1,1-(event.clientY-rect.top)/Math.max(1,rect.height)))];
    // Entering starts a fresh stroke so the jump from the last exit point does not fire a gust.
    if(enter)stepMouse=[...mouse];
    if(config.autoplay)paused=false;active=true;wake();
  }
  function restoreInitial(){clock=0;stepClock=0;mouse=[.5,.5];stepMouse=[.5,.5];clearTrail();}
  function leave(){
    active=false;stepMouse=[...mouse];
    // Hover-only mode (cover, or 持续飞行 off): leaving returns to the exact first frame.
    if(!config.autoplay||paused){cancelAnimationFrame(raf);raf=0;restoreInitial();draw();return;}
    wake();
  }
  function releaseTouch(){const id=touchId;touchId=null;if(id!==null&&root.hasPointerCapture(id))root.releasePointerCapture(id);}
  function reset(){releaseTouch();active=false;paused=true;cancelAnimationFrame(raf);raf=0;restoreInitial();draw();}
  function replay(){if(disposed)return;releaseTouch();active=false;restoreInitial();paused=false;draw();wake();}
  function play(){if(disposed)return;paused=false;wake();}
  function pause(){if(disposed)return;paused=true;cancelAnimationFrame(raf);raf=0;draw();}
  function seek(seconds){if(disposed||!Number.isFinite(seconds))return;clock=Math.max(0,seconds);draw();}
  function update(patch={}){
    if(disposed)return;
    Object.entries(patch).forEach(([key,value])=>{
      if(limits[key]&&Number.isFinite(value))config[key]=Math.max(limits[key][0],Math.min(limits[key][1],key==='cardCount'?Math.round(value):value));
      else if(colorKeys.includes(key)&&/^#[\da-f]{6}$/i.test(value))config[key]=value.toLowerCase();
      else if(flagKeys.includes(key)&&typeof value==='boolean')config[key]=value;
    });
    if(typeof patch.autoplay==='boolean')paused=!patch.autoplay;
    root.style.setProperty('--tunnel-background',config.background);draw();wake();
  }
  listen(root,'pointerenter',event=>{if(event.pointerType==='mouse')point(event,true);});
  listen(root,'pointermove',event=>{if(event.pointerType==='mouse'||event.pointerId===touchId)point(event);});
  listen(root,'pointerdown',event=>{if(event.button!==0)return;if(event.pointerType!=='mouse'){touchId=event.pointerId;root.setPointerCapture(touchId);point(event,true);}else point(event);});
  listen(root,'pointerleave',()=>{if(touchId===null)leave();});
  listen(root,'pointerup',event=>{if(event.pointerId===touchId){releaseTouch();leave();}});
  listen(root,'pointercancel',()=>{releaseTouch();leave();});listen(root,'lostpointercapture',()=>{if(touchId!==null){touchId=null;leave();}});
  listen(window,'blur',()=>{if(active)leave();});listen(window,'pagehide',pause);
  listen(media,'change',()=>{cancelAnimationFrame(raf);raf=0;draw();wake();});
  listen(document,'visibilitychange',()=>{cancelAnimationFrame(raf);raf=0;if(!document.hidden){draw();wake();}});
  listen(canvas,'webglcontextlost',event=>{event.preventDefault();lost=true;cancelAnimationFrame(raf);raf=0;programs={};textures={};targets={};buffers={};sizeKey='';fallback('WebGL 上下文已丢失，等待恢复。');});
  listen(canvas,'webglcontextrestored',()=>{if(disposed)return;lost=false;setup();restoreInitial();draw();wake();});
  const resizeObserver=new ResizeObserver(()=>{draw();wake();});resizeObserver.observe(root);
  const viewport=new IntersectionObserver(()=>{visible=onScreen();if(visible){draw();wake();}else{cancelAnimationFrame(raf);raf=0;}});viewport.observe(root);
  function destroy(){
    if(disposed)return;cancelAnimationFrame(raf);raf=0;releaseTouch();disposed=true;resizeObserver.disconnect();viewport.disconnect();listeners.splice(0).forEach(remove=>remove());
    release();gl?.getExtension('WEBGL_lose_context')?.loseContext();gl=null;canvas.remove();root.querySelector('.tunnel-fallback')?.remove();
    if(originalTab===null)root.removeAttribute('tabindex');else root.setAttribute('tabindex',originalTab);
    root.dataset.motion='destroyed';if(root.libraryComponent===api)delete root.libraryComponent;
  }
  const api={update,reset,replay,play,pause,seek,destroy,getConfig:()=>({...config}),getScene:()=>JSON.parse(JSON.stringify(scene)),getMouse:()=>[...mouse]};
  setup();update(options);root.libraryComponent=api;
  return api;
};
