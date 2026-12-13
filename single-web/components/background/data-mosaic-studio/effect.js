/* Independent visual reconstruction of Unicorn Studio's Automations scene. */
window.mountDataMosaic = function mountDataMosaic(root, options = {}) {
  root.libraryComponent?.destroy();
  const defaults = { background:'#000000', color:'#48c9fb', highlight:'#ddd3ff', speed:60, flow:27, noiseSpeed:10, partitionSpeed:17, dither:39, ditherSpeed:50, scale:100, density:70, grain:80, gradient:90, height:66, tracking:8, connections:true, connectionBrightness:130, response:35, autoplay:true, entranceDuration:1500 };
  const limits = { speed:[0,150], flow:[0,100], noiseSpeed:[0,100], partitionSpeed:[0,100], dither:[0,100], ditherSpeed:[0,100], scale:[50,200], density:[0,100], grain:[0,100], gradient:[0,100], height:[20,100], tracking:[0,24], connectionBrightness:[0,200], response:[0,100], entranceDuration:[0,3000] };
  let config = {...defaults}, disposed=false, lost=false, raf=0, clock=0, last=0, strength=0, active=false, keyDown=false, touchId=null;
  let px=.5, py=.5, tx=.5, ty=.5, frame=0;
  let paused=false, visible=true, age=0, lastRegions=[],lastTrackers=[],trackingCells=[],analysisKey='',analysisTime=-1,analysisPrevious=null,selectedCells=[];
  const originalTab=root.getAttribute('tabindex'); root.tabIndex=0;
  const media=matchMedia('(prefers-reduced-motion: reduce)'), listeners=[];
  const canvas=document.createElement('canvas'), overlay=document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true'); overlay.setAttribute('aria-hidden','true'); root.append(canvas,overlay);
  const ctx=overlay.getContext('2d');
  let gl, program, outlineProgram, analysisProgram, buffer, noiseTexture, signalTexture, signalBuffer, analysisTexture,analysisBuffer,targetWidth=0,targetHeight=0,shaders=[], uniforms={},outlineUniforms={};
  const analysisPixels=new Uint8Array(64*24*4);
  const vertex=`attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}`;
  const fragment=`
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 res, pointer;
uniform float time, flow, noiseSpeed, partitionSpeed, dither, ditherSpeed, scale, density, grain, gradient, bandHeight, strength, response, dpr, intro;
uniform sampler2D blueNoise;
uniform vec3 background, ink, highlight;
float hash(vec2 p){vec2 q=fract(p*vec2(.1031,.11369));return fract((q.x+q.y+.37)*(q.x*17.17+q.y*11.13+.13));}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
vec2 grad(vec2 p,float phase){float a=hash(p)*6.2831853+phase;return vec2(cos(a),sin(a));}
float perlin(vec2 p,float phase){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.);return .5+.7*mix(mix(dot(grad(i,phase),f),dot(grad(i+vec2(1,0),phase),f-vec2(1,0)),u.x),mix(dot(grad(i+vec2(0,1),phase),f-vec2(0,1)),dot(grad(i+1.,phase),f-1.),u.x),u.y);}
float source(vec2 p,float s){
  vec2 q=(p-vec2(time*230.*s*flow,0.))/vec2(6.0*s,5.6*s);
  return clamp(.73*perlin(q,time*noiseSpeed*2.2)+.27*perlin(q*1.85+vec2(19.,41.),time*noiseSpeed*2.2+.7),0.,1.);
}
vec3 splitState(vec2 id,float k){vec2 p=id+vec2(k*3.17,k*7.13);vec3 r=vec3(hash(p+13.),hash(p+37.),hash(p+51.))-.5;return .5+sign(r)*.455*pow(abs(r)*2.,vec3(.72));}
void main(){
  vec2 uv=vec2(gl_FragCoord.x/res.x,1.-gl_FragCoord.y/res.y);
  vec2 size=res/dpr,p=uv*size;
  float s=max(.42,min(size.x/1100.,size.y/650.)*scale);
  float halfBand=min(size.y*.5,size.x*.156)*bandHeight/.66;
  float bandDistance=abs(p.y-size.y*.5);
  float band=(1.-smoothstep(halfBand*.48,halfBand,bandDistance))*(.87+.13*smoothstep(0.,halfBand*.43,bandDistance));
  float row=floor(p.y/(69.*s)+.27),motion=partitionSpeed/.17;
  vec2 tile=vec2(112.*(.84+.36*hash(vec2(row,42.))),69.)*s,g=(p+vec2(0.,tile.y*.27))/tile;
  float transport=time*motion*2.2+hash(vec2(row,29.));
  float phaseStep=(floor(transport)+smoothstep(.86,1.,fract(transport)))/2.2;
  float travel=mix(time*motion,phaseStep,.70);
  float shift=hash(vec2(row,9.))*2.+sin(time*.32*motion+row*1.73)*.08-travel*(59.4*s/tile.x)*(.88+.24*hash(vec2(row,21.)));
  vec2 id=vec2(floor(g.x+shift),row),local=vec2(fract(g.x+shift),fract(g.y));
  float seed=hash(id),cycle=time*(1.08+seed*.48)*motion+seed*3.;
  float epoch=floor(cycle),blend=smoothstep(.28,.69,fract(cycle));
  vec3 cuts=mix(splitState(id,epoch),splitState(id,epoch+1.),blend);
  float side=step(cuts.x,local.x),cutY=mix(cuts.y,cuts.z,side),bottom=step(cutY,local.y);
  vec2 lo=vec2(side*cuts.x,bottom*cutY),hi=vec2(mix(cuts.x,1.,side),mix(cutY,1.,bottom));
  vec2 blockUV=clamp((local-lo)/(hi-lo),0.,1.);
  vec2 leaf=id*2.+vec2(side,bottom);
  float gateSeed=hash(leaf+11.),gateCycle=time*(1.42+gateSeed*.63)*motion+gateSeed*9.;
  float gateEpoch=floor(gateCycle),gateBlend=smoothstep(.27,.68,fract(gateCycle));
  float gate=mix(hash(leaf+vec2(gateEpoch*2.9,17.)),hash(leaf+vec2((gateEpoch+1.)*2.9,17.)),gateBlend);
  float cell=smoothstep(.67,.87,gate);
  float vertical=mix(blockUV.y,1.-blockUV.y,step(.5,hash(leaf+91.)));
  float horizontal=mix(blockUV.x,1.-blockUV.x,step(.5,hash(leaf+103.)));
  float ramp=mix(vertical,horizontal,step(.78,hash(leaf+51.)));
  float material=mix(1.,.15+1.4*pow(ramp,.64),gradient);
  float edge=1.-smoothstep(.15,1.1,min(min((local.x-lo.x)*tile.x,(hi.x-local.x)*tile.x),min((local.y-lo.y)*tile.y,(hi.y-local.y)*tile.y))/s);
  vec2 dots=p/(4.8*s),di=floor(dots),df=fract(dots);
  float n=hash(di),n2=hash(di+17.);
  vec2 offset=vec2((n-.5)*.42,(n2-.5)*.42);
  float dotShape=1.-smoothstep(.20,.40,length(df-.5-offset));
  float tex=source(p,s);
  float scattered=dotShape*step(1.-density*.82,n2)*(.073+tex*.158);
  float base=density*(.008+.255*pow(tex,1.4))+scattered;
  // Adjacent leaves share boundaries; fine gradient noise rides inside them.
  float ridge=1.-smoothstep(.022,.085,abs(tex-.50));
  float textured=clamp(.67+1.48*(tex-.5)-.46*ridge,.10,.98);
  float fill=cell*material*mix(.68,textured,grain);
  float value=base+fill*1.40+edge*cell*(.38+.27*material);
  float phase=floor(time*ditherSpeed*30.);
  vec2 rankUV=(floor(p/max(1.,1.8*s))+vec2(phase*17.,phase*11.)+.5)/32.;
  float threshold=texture2D(blueNoise,rankUV).r*.996+.002;
  float luminance=clamp(value,0.,1.);
  float quantized=step(threshold,luminance);
  value=mix(luminance,quantized,dither*mix(.10,1.,smoothstep(.16,.42,luminance)))*band;
  vec2 delta=(uv-pointer)*vec2(size.x/size.y,1.);
  float probe=exp(-dot(delta,delta)/.005)*strength*response;
  value=clamp(value*(1.+probe*.55),0.,1.);
  vec3 color=mix(ink,min(vec3(1.),ink*vec3(.17,1.18,1.06)),smoothstep(.25,.88,value)*.63);
  color=mix(mix(ink,vec3(dot(ink,vec3(.2126,.7152,.0722))),.84)*.72,color,smoothstep(.14,.40,luminance));
  vec3 blockColor=mix(ink*vec3(.15,.34,.82),color,smoothstep(.02,.85,ramp));
  color=mix(color,blockColor,gradient*cell*.55);
  vec3 result=mix(background,color,value);
  // A small, soft halo also exists in the black spaces between the pixels.
  result=mix(result,mix(ink,highlight,.35),probe*.15);
  float reveal=smoothstep(.36,.96,intro);
  vec2 startUV=(uv-vec2(.5))*vec2(size.x/size.y,1.);
  float startCloud=exp(-dot(startUV,startUV)/.018)*(.035+noise(p*.18)*.055);
  result=mix(background,result,reveal)+ink*startCloud*(1.-reveal);
  // Preserve pre-dither signal in the off-screen alpha channel for tracking.
  // This is never displayed as canvas transparency.
  gl_FragColor=vec4(result,clamp(luminance*(1.+probe*.55)*band*reveal,0.,1.));
}`;
  const analysisFragment=`precision mediump float;
uniform sampler2D signal;
uniform float span;
void main(){
  vec2 uv=vec2(gl_FragCoord.x/64.,.5+(gl_FragCoord.y/24.-.5)*span);
  vec2 stepUV=vec2(1./64.,span/24.)*.32;
  float sum=0.;float high=0.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    float v=texture2D(signal,uv+vec2(float(x),float(y))*stepUV).a;
    sum+=v;high=max(high,v);
  }
  gl_FragColor=vec4(sum/9.,high,0.,1.);
}`;
  // Outline is a separate image-space pass: it sees the composed, dithered
  // image, including the contours of individual noise patches and cells.
  const outlineFragment=`precision mediump float;
uniform sampler2D signal;
uniform vec2 resolution;
uniform float pixel,detail;
uniform vec3 background,ink;
// Monotone response fitted to the mature clip's blue-channel percentiles.
// Mixed in only when the texture/dither are enabled to retain control utility.
float signalCurve(float x){
  float v=x*255.;
  if(v<8.)return v*.75/255.;
  if(v<11.)return mix(6.,12.,(v-8.)/3.)/255.;
  if(v<39.)return mix(12.,33.,(v-11.)/28.)/255.;
  if(v<173.)return mix(33.,118.,(v-39.)/134.)/255.;
  if(v<238.)return mix(118.,195.,(v-173.)/65.)/255.;
  return mix(195.,255.,clamp((v-238.)/14.,0.,1.))/255.;
}
// Reference palette estimated from the supplied video's RGB samples, indexed
// by blue intensity. Custom user tints gradually disengage this correction.
vec2 referenceChroma(float b){
  float v=b*255.;
  if(v<23.)return mix(vec2(.51,.84),vec2(.42,.81),clamp((v-9.)/14.,0.,1.));
  if(v<48.)return mix(vec2(.42,.81),vec2(.25,.73),(v-23.)/25.);
  if(v<100.)return mix(vec2(.25,.73),vec2(.16,.68),(v-48.)/52.);
  if(v<171.)return mix(vec2(.16,.68),vec2(.19,.77),(v-100.)/71.);
  return mix(vec2(.19,.77),vec2(.35,.88),clamp((v-171.)/61.,0.,1.));
}
void main(){
  vec2 uv=gl_FragCoord.xy/resolution,stepUV=vec2(max(1.,pixel))/resolution;
  vec3 c=texture2D(signal,uv).rgb;
  vec3 l=texture2D(signal,uv-vec2(stepUV.x,0.)).rgb,r=texture2D(signal,uv+vec2(stepUV.x,0.)).rgb;
  vec3 u=texture2D(signal,uv+vec2(0.,stepUV.y)).rgb,d=texture2D(signal,uv-vec2(0.,stepUV.y)).rgb;
  vec3 diff=abs(l-r)+abs(u-d);
  float edge=smoothstep(.035,.48,max(max(diff.r,diff.g),diff.b));
  float signalLevel=length(c-background);
  vec3 cyan=mix(ink,vec3(0.,.77,.98),.56);
  vec3 traced=mix(c*vec3(.30,.52,.72),cyan,smoothstep(.60,1.1,signalLevel));
  float opacity=.67*edge*mix(.30,1.,detail)*mix(.55,1.,smoothstep(.08,.35,signalLevel));
  vec3 result=mix(c,traced,opacity);
  if(dot(background,vec3(.2126,.7152,.0722))<.2){
    vec3 signal=result-background;float peak=max(max(abs(signal.r),abs(signal.g)),abs(signal.b));
    float level=mix(peak,signalCurve(peak),detail);
    result=background+signal*(level/max(.0001,peak));
    float affinity=(1.-smoothstep(.025,.32,length(ink-vec3(.28235,.78824,.98431))))*(1.-smoothstep(.02,.22,length(background)));
    float b=clamp(result.b-background.b,0.,1.);vec2 chroma=referenceChroma(b);
    result=mix(result,background+vec3(chroma*b,b),detail*affinity*.83);
  }
  gl_FragColor=vec4(clamp(result,0.,1.),1.);
}`;
  function listen(target,type,handler,opts){ target.addEventListener(type,handler,opts); listeners.push(()=>target.removeEventListener(type,handler,opts)); }
  function release(){
    if(!gl)return;
    if(noiseTexture)gl.deleteTexture(noiseTexture);noiseTexture=null;
    if(signalTexture)gl.deleteTexture(signalTexture);signalTexture=null;
    if(signalBuffer)gl.deleteFramebuffer(signalBuffer);signalBuffer=null;
    if(analysisTexture)gl.deleteTexture(analysisTexture);analysisTexture=null;
    if(analysisBuffer)gl.deleteFramebuffer(analysisBuffer);analysisBuffer=null;
    if(analysisProgram)gl.deleteProgram(analysisProgram);analysisProgram=null;
    clearTracking();
    if(outlineProgram)gl.deleteProgram(outlineProgram);outlineProgram=null;targetWidth=targetHeight=0;
    if(buffer)gl.deleteBuffer(buffer); if(program)gl.deleteProgram(program);
    shaders.forEach(shader=>gl.deleteShader(shader)); shaders=[]; program=buffer=null; uniforms={};outlineUniforms={};
  }
  function fallback(message){
    root.dataset.renderer='unavailable';
    let node=root.querySelector('.mosaic-fallback');
    if(!node){node=document.createElement('p');node.className='mosaic-fallback';node.setAttribute('role','status');root.append(node);}
    node.textContent=message;
  }
  function setup(){
    gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,preserveDrawingBuffer:true});
    if(!gl){fallback('当前浏览器不支持 WebGL，无法显示数据马赛克。');return;}
    try{
      function compile(type,source){
        const shader=gl.createShader(type); shaders.push(shader);gl.shaderSource(shader,source);gl.compileShader(shader);
        if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(shader));
        return shader;
      }
      const vs=compile(gl.VERTEX_SHADER,vertex);
      function link(source){const p=gl.createProgram();gl.attachShader(p,vs);gl.attachShader(p,compile(gl.FRAGMENT_SHADER,source));gl.bindAttribLocation(p,0,'position');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){const reason=gl.getProgramInfoLog(p);gl.deleteProgram(p);throw new Error(reason);}return p;}
      program=link(fragment);outlineProgram=link(outlineFragment);analysisProgram=link(analysisFragment);
      gl.useProgram(program);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      noiseTexture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,noiseTexture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,32,32,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,blueNoiseRanks());
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
      gl.uniform1i(gl.getUniformLocation(program,'blueNoise'),0);
      signalTexture=gl.createTexture();signalBuffer=gl.createFramebuffer();
      analysisTexture=gl.createTexture();analysisBuffer=gl.createFramebuffer();
      gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,analysisTexture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,64,24,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER,analysisBuffer);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,analysisTexture,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      const pos=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
      root.querySelector('.mosaic-fallback')?.remove();root.dataset.renderer='WebGL';
    }catch(error){release();fallback('WebGL 着色器初始化失败。');console.error('Data Mosaic:',error);}
  }
  const rgb=value=>[1,3,5].map(i=>parseInt(value.slice(i,i+2),16)/255);
  const fract=n=>n-Math.floor(n),mix=(a,b,t)=>a+(b-a)*t;
  const hash2=(x,y)=>{const a=fract(x*.1031),b=fract(y*.11369);return fract((a+b+.37)*(a*17.17+b*11.13+.13));};
  const hash=n=>hash2(n,1);
  const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
  // Deterministic toroidal void-and-cluster rank mask, generated once per mount.
  // Gaussian energy is updated locally; no external bitmap is required.
  function blueNoiseRanks(){
    const side=32,total=side*side,occupied=new Uint8Array(total),energy=new Float64Array(total),ranks=new Uint16Array(total),kernel=[];
    for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++)kernel.push([x,y,Math.exp(-(x*x+y*y)/4.5)]);
    const change=(index,sign)=>{const x=index%side,y=Math.floor(index/side);occupied[index]=sign>0?1:0;for(const [dx,dy,w]of kernel)energy[((y+dy+side)%side)*side+(x+dx+side)%side]+=sign*w;};
    const extreme=(on,max)=>{let pick=-1,best=max?-Infinity:Infinity;for(let i=0;i<total;i++)if(occupied[i]===on&&(max?energy[i]>best:energy[i]<best)){best=energy[i];pick=i;}return pick;};
    const indices=Array.from({length:total},(_,i)=>i).sort((a,b)=>hash2(a,71)-hash2(b,71)),initial=103;
    for(let i=0;i<initial;i++)change(indices[i],1);
    for(let i=0;i<total*2;i++){const cluster=extreme(1,true);change(cluster,-1);const hole=extreme(0,false);change(hole,1);if(hole===cluster)break;}
    const seed=occupied.slice(),seedEnergy=energy.slice();
    for(let rank=initial-1;rank>=0;rank--){const i=extreme(1,true);ranks[i]=rank;change(i,-1);}
    occupied.set(seed);energy.set(seedEnergy);
    for(let rank=initial;rank<total/2;rank++){const i=extreme(0,false);ranks[i]=rank;change(i,1);}
    const half=occupied.slice();occupied.fill(0);energy.fill(0);for(let i=0;i<total;i++)if(!half[i])change(i,1);
    for(let rank=total/2;rank<total;rank++){const i=extreme(1,true);ranks[i]=rank;change(i,-1);}
    return Uint8Array.from(ranks,rank=>Math.round((rank+.5)/total*255));
  }
  const entry=()=>media.matches||config.entranceDuration===0?1:Math.min(1,age/(config.entranceDuration/1000));
  function splitState(x,y,k){const a=x+k*3.17,b=y+k*7.13;return [13,37,51].map(offset=>{const r=hash2(a+offset,b+offset)-.5;return .5+Math.sign(r)*.455*Math.pow(Math.abs(r)*2,.72);});}
  function regions(width,height){
    const s=Math.max(.42,Math.min(width/1100,height/650)*config.scale/100),ch=69*s,items=[],motion=config.partitionSpeed/17;
    for(let row=0;row<Math.ceil(height/ch+.27);row++){
      const cw=112*s*(.84+.36*hash2(row,42)),transport=clock*motion*2.2+hash2(row,29),phaseStep=(Math.floor(transport)+smooth(.86,1,fract(transport)))/2.2,travel=mix(clock*motion,phaseStep,.70);
      const shift=hash2(row,9)*2+Math.sin(clock*.32*motion+row*1.73)*.08-travel*(59.4*s/cw)*(.88+.24*hash2(row,21));
      for(let col=Math.floor(shift);col<Math.ceil(width/cw+shift);col++){
        const seed=hash2(col,row),cycle=clock*(1.08+seed*.48)*motion+seed*3,k=Math.floor(cycle),t=smooth(.28,.69,fract(cycle));
        const a=splitState(col,row,k),b=splitState(col,row,k+1),cuts=a.map((v,i)=>mix(v,b[i],t));
        for(let side=0;side<2;side++)for(let bottom=0;bottom<2;bottom++){
          const cutY=cuts[side+1],lx=side*cuts[0],ly=bottom*cutY,hx=side?1:cuts[0],hy=bottom?1:cutY;
          const x=(col-shift+lx)*cw,y=(row+ly-.27)*ch,w=(hx-lx)*cw,h=(hy-ly)*ch,cx=x+w/2,cy=y+h/2;
          const leafx=col*2+side,leafy=row*2+bottom,gateSeed=hash2(leafx+11,leafy+11),gateCycle=clock*(1.42+gateSeed*.63)*motion+gateSeed*9,gk=Math.floor(gateCycle),gt=smooth(.27,.68,fract(gateCycle));
          const gate=mix(hash2(leafx+gk*2.9,leafy+17),hash2(leafx+(gk+1)*2.9,leafy+17),gt),power=smooth(.67,.87,gate);
          const halfBand=Math.min(height*.5,width*.156)*config.height/66,distance=Math.abs(cy-height*.5),band=(1-smooth(halfBand*.48,halfBand,distance))*(.87+.13*smooth(0,halfBand*.43,distance));
          if(power*band<.27||cx<6||cx>width-6||w*h<70*s*s)continue;
          items.push({id:row+':'+col+':'+side+':'+bottom,x,y,width:w,height:h,cx,cy,size:Math.sqrt(w*h/(cw*ch))*.5,score:power*band*(.4+Math.sqrt(w*h/(cw*ch)))});
        }
      }
    }return items;
  }
  function clearTracking(){analysisKey='';analysisTime=-1;analysisPrevious=null;trackingCells=[];selectedCells=[];lastTrackers=[];}
  function analyzeSignal(width,height){
    const count=Math.round(config.tracking);
    if(!count||width<1||height<1){clearTracking();return;}
    const halfBand=Math.min(height*.5,width*.156)*config.height/66;
    const rowHeight=Math.min(width*.078125,height/4,halfBand*.68);
    const key=[width,height,config.scale,config.height,config.gradient,config.density,config.grain,config.dither,config.flow,config.noiseSpeed,config.partitionSpeed,count,Math.floor(entry()*12)].join(':');
    if(key===analysisKey&&Math.abs(clock-analysisTime)<.105&&!(clock===0&&analysisTime!==0))return;
    const continued=key===analysisKey&&clock>=analysisTime&&analysisTime>=0;
    const prior=continued?new Map(lastTrackers.map(p=>[p.id,p])):new Map();
    if(!continued){analysisPrevious=null;selectedCells=[];}
    analysisKey=key;analysisTime=clock;
    // Small 64x24 GPU reduction of the actual pre-dither signal. This reads
    // 6 KiB roughly ten times per second, not the full scene every frame.
    gl.bindFramebuffer(gl.FRAMEBUFFER,analysisBuffer);gl.viewport(0,0,64,24);gl.useProgram(analysisProgram);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,signalTexture);
    gl.uniform1i(gl.getUniformLocation(analysisProgram,'signal'),1);gl.uniform1f(gl.getUniformLocation(analysisProgram,'span'),rowHeight*3/height);
    gl.drawArrays(gl.TRIANGLES,0,3);gl.readPixels(0,0,64,24,gl.RGBA,gl.UNSIGNED_BYTE,analysisPixels);
    const cells=[],columnWidth=width/8,old=new Set(selectedCells.map(p=>p.id));
    for(let row=0;row<3;row++)for(let col=0;col<8;col++){
      let mean=0,motion=0,coverage=0,peak=0,weight=0,weightedX=0,weightedY=0;
      for(let y=0;y<8;y++)for(let x=0;x<8;x++){
        const index=(((2-row)*8+y)*64+col*8+x)*4,v=analysisPixels[index]/255;
        mean+=v;coverage+=smooth(.12,.46,v);peak=Math.max(peak,analysisPixels[index+1]/255);
        const delta=analysisPrevious?Math.abs(v-analysisPrevious[index]/255):0;
        motion+=delta;
        const interest=smooth(.10,.50,v)*.35+delta*1.3;
        weight+=interest;weightedX+=interest*((x+.5)/8-.5);weightedY+=interest*(.5-(y+.5)/8);
      }
      mean/=64;coverage/=64;motion/=64;
      const id=row+':'+col,score=mean*.9+coverage*.38+motion*.86+(old.has(id)?.055:0);
      const x=col*columnWidth,y=height*.5+(row-1.5)*rowHeight;
      const cx=x+columnWidth*.5,cy=y+rowHeight*.5;
      // Grid anchors constrain positions, but actual moving texture pulls each
      // point toward its local signal centroid, as seen in the reference clip.
      const tx=cx+weightedX/Math.max(.001,weight)*columnWidth*.68,ty=cy+weightedY/Math.max(.001,weight)*rowHeight*.58;
      const previous=prior.get(id),fromX=previous?.x??cx,fromY=previous?.y??cy;
      cells.push({id,row,col,x,y,width:columnWidth,height:rowHeight,cx,cy,targetX:mix(fromX,tx,.82),targetY:mix(fromY,ty,.82),fromX,fromY,mean,coverage,motion,peak,score,size:.06+Math.sqrt(coverage)*.42});
    }
    analysisPrevious=analysisPixels.slice();trackingCells=cells;
    const candidates=cells.filter(p=>p.peak>.075&&p.mean>.024).sort((a,b)=>b.score-a.score),chosen=[];
    // The source's markers sit on an eight-column sampling lattice. Prefer
    // spatially distributed cells, keeping a short score bonus for existing ones.
    for(const p of candidates){if(chosen.length>=count)break;if(!chosen.some(q=>q.col===p.col))chosen.push(p);}
    for(const p of candidates){if(chosen.length>=count)break;if(!chosen.includes(p))chosen.push(p);}
    selectedCells=chosen.sort((a,b)=>a.row-b.row||a.col-b.col);
  }
  function tracking(width,height,dpr){
    if(!ctx)return;
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
    const unit=Math.max(.65,Math.min(width/1000,height/600)),reveal=smooth(.36,.96,entry());
    lastRegions=regions(width,height);
    const points=selectedCells.map(region=>{
      const jitter=(hash(Math.floor(clock*20)+region.col*13.2+region.row*7.3)-.5)*2.1*unit;
      const progress=clock===0?0:smooth(0,.095,Math.max(0,clock-analysisTime));
      return {id:region.id,x:mix(region.fromX,region.targetX,progress)+jitter,y:mix(region.fromY,region.targetY,progress)+jitter*.5,size:region.size,motion:region.motion,mean:region.mean,box:{x:region.x,y:region.y,width:region.width,height:region.height}};
    });
    lastTrackers=points;
    const background=rgb(config.background),darkSurface=background[0]*.2126+background[1]*.7152+background[2]*.0722<.5;
    const signalColor=darkSurface?'rgb('+rgb(config.highlight).map((channel,i)=>Math.round(mix(channel,rgb(config.color)[i],.22)*255)).join(',')+')':config.color;
    ctx.lineWidth=Math.max(1.3,1.55*unit);ctx.lineCap='round';ctx.strokeStyle=signalColor;ctx.fillStyle=signalColor;
    ctx.shadowColor=config.color;ctx.shadowBlur=2.1*unit;
    let links=0,energy=0;
    if(config.connections){
      points.forEach((p,i)=>{
        const q=points[(i+1)%points.length];
        const offset=hash2(p.box.x/width*8,q.box.x/width*8+p.box.y/height*4);
        const cycle=clock*(.8+offset*.45)+offset*2.7,part=fract(cycle);
        if(part>.76||points.length<2||config.connectionBrightness===0)return;
        const alpha=Math.min(1,part/.055)*(1-Math.max(0,(part-.56)/.20));
        if(Math.hypot(q.x-p.x,q.y-p.y)>Math.max(width,height)*.5)return;
        ctx.globalAlpha=reveal*Math.min(1,alpha*config.connectionBrightness/100);ctx.setLineDash([1.5*unit,4.7*unit]);ctx.lineDashOffset=-Math.floor(clock*15)*.35*unit;
        ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();
        links++;energy+=alpha;
      });
    }
    root.dataset.links=String(links);root.dataset.linkEnergy=energy.toFixed(4);
    ctx.shadowBlur=1.4*unit;ctx.setLineDash([]);ctx.lineDashOffset=0;ctx.font=`600 ${Math.max(7,7.8*unit)}px monospace`;ctx.textBaseline='top';
    points.forEach((p,i)=>{
      const side=6.4*unit;ctx.globalAlpha=.95*reveal;ctx.strokeRect(p.x-side/2,p.y-side/2,side,side);
      ctx.globalAlpha=.55*reveal;ctx.fillRect(p.x-1,p.y-1,2,2);
      const text=p.size.toFixed(4);
      const textWidth=ctx.measureText(text).width;
      const x=Math.max(2,Math.min(width-textWidth-2,p.x-textWidth-5*unit));
      ctx.globalAlpha=.9*reveal;ctx.fillText(text,x,p.y+29*unit);
    });
    ctx.globalAlpha=1;
  }
  function draw(){
    if(disposed||lost||!program)return;
    const rect=root.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.5);
    const w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));
    if(canvas.width!==w||canvas.height!==h){canvas.width=overlay.width=w;canvas.height=overlay.height=h;}
    if(targetWidth!==w||targetHeight!==h){
      targetWidth=w;targetHeight=h;gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,signalTexture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER,signalBuffer);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,signalTexture,0);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,signalBuffer);
    gl.viewport(0,0,w,h);gl.useProgram(program);
    const loc=name=>uniforms[name]??(uniforms[name]=gl.getUniformLocation(program,name));
    gl.uniform2f(loc('res'),w,h);gl.uniform2f(loc('pointer'),px,py);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,noiseTexture);
    const values={time:clock,flow:config.flow/100,noiseSpeed:config.noiseSpeed/100,partitionSpeed:config.partitionSpeed/100,dither:config.dither/100,ditherSpeed:config.ditherSpeed/100,scale:config.scale/100,density:config.density/100,grain:config.grain/100,gradient:config.gradient/100,bandHeight:config.height/100,strength,response:config.response/100,dpr,intro:entry()};
    Object.entries(values).forEach(([name,value])=>gl.uniform1f(loc(name),value));
    for(const [name,key]of [['background','background'],['ink','color'],['highlight','highlight']])gl.uniform3fv(loc(name),rgb(config[key]));
    gl.drawArrays(gl.TRIANGLES,0,3);
    analyzeSignal(rect.width,rect.height);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.useProgram(outlineProgram);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,signalTexture);
    const out=name=>outlineUniforms[name]??(outlineUniforms[name]=gl.getUniformLocation(outlineProgram,name));
    gl.uniform1i(out('signal'),1);gl.uniform2f(out('resolution'),w,h);
    gl.uniform1f(out('pixel'),Math.max(1,dpr*Math.max(.42,Math.min(rect.width/1100,rect.height/650)*config.scale/100)*1.5));gl.uniform1f(out('detail'),Math.max(config.grain,config.dither)/100);
    gl.uniform3fv(out('background'),rgb(config.background));gl.uniform3fv(out('ink'),rgb(config.color));
    gl.drawArrays(gl.TRIANGLES,0,3);tracking(rect.width,rect.height,dpr);
    const running=!paused&&(config.autoplay||entry()<1)&&visible&&!document.hidden&&!media.matches&&(config.speed>0||entry()<1);
    root.dataset.motion=active?(media.matches?'reduced':'active'):(running?'running':(raf?'settling':'idle'));
    root.dataset.running=String(running);
    root.dataset.paused=String(paused);root.dataset.visible=String(visible);root.dataset.reduced=String(media.matches);
    root.dataset.time=clock.toFixed(4);root.dataset.strength=strength.toFixed(4);root.dataset.frame=String(++frame);root.dataset.entrance=entry().toFixed(4);root.dataset.trackedRegions=String(lastTrackers.length);
  }
  function tick(now){
    raf=0;if(disposed||lost||!program||document.hidden||!visible)return;
    const dt=Math.min(.05,(now-last)/1000);last=now;const k=1-Math.exp(-dt*10);
    px+=(tx-px)*k;py+=(ty-py)*k;strength+=((active?1:0)-strength)*k;
    const running=!paused&&(config.autoplay||entry()<1);
    if(running||active){clock+=dt*config.speed/60;age+=dt;}
    else clock*=Math.exp(-dt*12);
    const moving=(running&&(config.speed>0||entry()<1))||active||strength>.001||(!running&&clock>.001);
    if(moving)raf=requestAnimationFrame(tick);else{strength=0;if(!running)clock=0;px=py=tx=ty=.5;}
    draw();
  }
  function wake(){
    visible=onScreen();
    if(disposed||lost||!program||document.hidden||!visible)return;
    if(media.matches){cancelAnimationFrame(raf);raf=0;clock=0;strength=active?1:0;px=tx;py=ty;draw();return;}
    if(!raf){last=performance.now();raf=requestAnimationFrame(tick);}
  }
  function onScreen(){
    const rect=root.getBoundingClientRect();
    return root.isConnected&&rect.width>0&&rect.height>0&&rect.bottom>0&&rect.right>0&&rect.top<innerHeight&&rect.left<innerWidth;
  }
  function point(event){
    const rect=root.getBoundingClientRect();tx=Math.max(0,Math.min(1,(event.clientX-rect.left)/Math.max(1,rect.width)));ty=Math.max(0,Math.min(1,(event.clientY-rect.top)/Math.max(1,rect.height)));
    active=true;keyDown=false;if(config.autoplay)paused=false;wake();
  }
  function leave(){active=keyDown=false;wake();}
  function releaseTouch(){const id=touchId;touchId=null;if(id!==null&&root.hasPointerCapture(id))root.releasePointerCapture(id);}
  function clearInteraction(){releaseTouch();active=keyDown=false;tx=ty=.5;}
  function reset(){clearInteraction();clearTracking();paused=true;cancelAnimationFrame(raf);raf=0;clock=strength=0;age=config.entranceDuration/1000;px=py=.5;draw();}
  function replay(){if(disposed)return;clearInteraction();clearTracking();clock=strength=age=0;paused=false;draw();wake();}
  function play(){if(disposed)return;paused=false;wake();}
  function pause(){if(disposed)return;paused=true;clearInteraction();cancelAnimationFrame(raf);raf=0;strength=0;draw();}
  function update(patch={}){
    if(disposed)return;
    Object.entries(patch).forEach(([key,value])=>{
      if(limits[key]&&Number.isFinite(value))config[key]=Math.max(limits[key][0],Math.min(limits[key][1],value));
      else if(['background','color','highlight'].includes(key)&&/^#[\da-f]{6}$/i.test(value))config[key]=value;
      else if(['connections','autoplay'].includes(key)&&typeof value==='boolean')config[key]=value;
    });
    if(typeof patch.autoplay==='boolean')paused=!patch.autoplay;
    root.style.setProperty('--mosaic-background',config.background);clearInteraction();strength=0;px=py=.5;draw();wake();
  }
  listen(root,'pointerenter',event=>{if(event.pointerType==='mouse')point(event);});
  listen(root,'pointermove',event=>{if(event.pointerType==='mouse'||event.pointerId===touchId)point(event);});
  listen(root,'pointerdown',event=>{if(event.button!==0)return;if(event.pointerType!=='mouse'){touchId=event.pointerId;root.setPointerCapture(touchId);}point(event);});
  listen(root,'pointerleave',()=>{if(touchId===null)leave();});
  listen(root,'pointerup',event=>{if(event.pointerId===touchId){releaseTouch();leave();}});
  listen(root,'pointercancel',()=>{clearInteraction();leave();});listen(root,'lostpointercapture',()=>{if(touchId!==null){touchId=null;leave();}});
  listen(root,'keydown',event=>{if(!['Enter',' '].includes(event.key))return;event.preventDefault();if(event.repeat)return;keyDown=active=true;if(config.autoplay)paused=false;tx=ty=.5;wake();});
  listen(root,'keyup',event=>{if(keyDown&&['Enter',' '].includes(event.key)){event.preventDefault();leave();}});
  listen(root,'blur',()=>{clearInteraction();leave();});listen(window,'blur',()=>{clearInteraction();leave();});listen(window,'pagehide',pause);
  listen(media,'change',()=>{cancelAnimationFrame(raf);raf=0;clearInteraction();strength=clock=0;draw();wake();});
  listen(document,'visibilitychange',()=>{clearInteraction();strength=0;cancelAnimationFrame(raf);raf=0;if(!document.hidden){draw();wake();}});
  listen(canvas,'webglcontextlost',event=>{event.preventDefault();lost=true;cancelAnimationFrame(raf);raf=0;fallback('WebGL 上下文已丢失，等待恢复。');});
  listen(canvas,'webglcontextrestored',()=>{if(disposed)return;lost=false;release();setup();clearInteraction();strength=0;draw();wake();});
  const resize=new ResizeObserver(()=>{draw();wake();});resize.observe(root);
  // Observer deliveries can describe an earlier layout after resize or a rapid
  // scroll/restore. Recheck the live bounds before parking a visible canvas.
  const viewport=new IntersectionObserver(()=>{visible=onScreen();if(visible){draw();wake();}else{clearInteraction();strength=0;cancelAnimationFrame(raf);raf=0;}});viewport.observe(root);
  function destroy(){
    if(disposed)return;reset();disposed=true;resize.disconnect();viewport.disconnect();listeners.splice(0).forEach(remove=>remove());release();canvas.remove();overlay.remove();root.querySelector('.mosaic-fallback')?.remove();
    if(originalTab===null)root.removeAttribute('tabindex');else root.setAttribute('tabindex',originalTab);
    root.dataset.motion='destroyed';if(root.libraryComponent===api)delete root.libraryComponent;
  }
  const api={update,reset,replay,play,pause,destroy,getConfig:()=>({...config}),getRegions:()=>lastRegions.map(p=>({...p})),getTrackingCells:()=>trackingCells.map(p=>({...p})),getTrackers:()=>lastTrackers.map(p=>({...p,box:{...p.box}}))};setup();update(options);root.libraryComponent=api;
  document.fonts?.ready.then(()=>{if(!disposed)draw();});return api;
};
