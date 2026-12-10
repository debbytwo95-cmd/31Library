/* Heater Logo — independent WebGL renderer; no Unicorn runtime required. */
window.mountHeaterLogo = function mountHeaterLogo(root, options = {}) {
  root.libraryComponent?.destroy();
  // Verified against Aryna Livadari's Electric Heater Mark shader and controls.
  const defaults = { size:76, lines:20, thickness:78, taper:77, entryDuration:2560, rowStagger:82, entrance:true, heat:60, glow:78, streak:38, ambient:100, grain:18, distortion:35, speed:100, color:'#f16a39', background:'#080302', image:'' };
  let config = {...defaults, ...options}, alive = true, active = false, visible = true, level = 0, time = 0, raf = 0, last = 0, frame = 0, loaded = false, generation = 0;
  const canvas = root.querySelector('canvas') || root.appendChild(document.createElement('canvas'));
  const gl = canvas.getContext('webgl', {alpha:false, antialias:false, preserveDrawingBuffer:true});
  const removers = [], media = matchMedia('(prefers-reduced-motion: reduce)');
  const originalTab = root.getAttribute('tabindex'); root.tabIndex = 0;
  const listen = (target, type, fn) => { target.addEventListener(type, fn); removers.push(() => target.removeEventListener(type, fn)); };
  const numeric = {size:[20,82], lines:[8,48], thickness:[0,100], taper:[0,100], entryDuration:[400,4000], rowStagger:[0,100], heat:[20,180], glow:[0,150], streak:[0,100], ambient:[0,200], grain:[0,50], distortion:[0,100], speed:[20,200]};
  function normalize(next) {
    const c = {...config,...next};
    for (const [key,[min,max]] of Object.entries(numeric)) c[key] = Math.min(max,Math.max(min,Number.isFinite(Number(c[key])) ? Number(c[key]) : defaults[key]));
    for (const key of ['color','background']) if (!/^#[0-9a-f]{6}$/i.test(c[key])) c[key] = defaults[key];
    return c;
  }
  config = normalize(config);
  let opening = Boolean(config.entrance) && !media.matches, entrance = opening ? 0 : 1, openingElapsed = 0;
  function state(value) { root.dataset.motion = value; root.dataset.level = level.toFixed(3); root.dataset.entrance = entrance.toFixed(3); }
  if (!gl) {
    const note = document.createElement('span'); note.className = 'heater-fallback'; note.textContent = '此效果需要浏览器支持 WebGL。'; root.append(note); root.dataset.renderer = 'unavailable';
    const api = {update(next){config = normalize(next);},getConfig:()=>({...config}),open(){},reset(){},destroy(){note.remove();delete root.libraryComponent;}}; root.libraryComponent = api; return api;
  }
  const vertex = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fragment = `precision highp float;
uniform vec2 res;uniform sampler2D mask;
uniform float size,lines,thickness,taper,entrance,introDuration,rowStagger,heat,glow,streak,ambient,grain,distortion,t,level;uniform vec3 ink,bg;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float sampleMask(vec2 p){return texture2D(mask,clamp(p,0.,1.)).r*step(0.,p.x)*step(p.x,1.)*step(0.,p.y)*step(p.y,1.);}
float rowIndex(float y){return clamp(floor((.875-y)/.75*lines),0.,lines-1.);}
float rowGrow(){return min(.22,introDuration*.25);}
float stagger(){return min(.15*rowStagger,max(introDuration*.55-rowGrow(),.01)/max(lines-1.,1.));}
float rowTime(float index){return entrance*introDuration-clamp(index,0.,lines-1.)*stagger();}
float rowLight(float index){
  float age=rowTime(index),flicker=hash(vec2(index+1.,floor(entrance*introDuration*26.)+3.));
  return step(0.,age)*smoothstep(0.,.06,age)*mix(.25+.75*step(.35,flicker),1.,smoothstep(.06,.16,age));
}
float rowWidth(float index){return mix(.14,1.,smoothstep(.03,.03+rowGrow(),rowTime(index)));}
float targetDuty(float y){
  float logoY=clamp((y-.125)/.75,0.,1.);
  return mix(mix(.25,.92,thickness),mix(.14,.96,logoY),taper);
}
float heatProgress(){return smoothstep(((lines-1.)*stagger()+rowGrow())*.35,introDuration,entrance*introDuration);}
float stripe(float y){
  float row=(.875-y)/.75*lines,index=rowIndex(y);
  float halfWidth=targetDuty(y)*rowWidth(index)*.5;
  float aa=.65*lines/max(min(res.x,res.y)*size*.75,1.);
  return (1.-smoothstep(halfWidth-aa,halfWidth+aa,abs(fract(row)-.5)))*rowLight(index);
}
void main(){
vec2 uv=gl_FragCoord.xy/res;float side=min(res.x,res.y)*size;
vec2 q=(gl_FragCoord.xy-res*.5)/side+.5;
    float warp=sin(q.y*48.+t*2.7)*sin(q.y*13.-t)*.003*distortion*level*step(.001,t);
q.x+=warp;
float m=sampleMask(q),index=rowIndex(q.y);
float band=stripe(q.y);
float warming=heatProgress(),duty=targetDuty(q.y);
float interior=(sampleMask(q+vec2(.0135,0.))+sampleMask(q-vec2(.0135,0.))+sampleMask(q+vec2(0.,.0135))+sampleMask(q-vec2(0.,.0135)))*.25;
float hot=(.18+.55*smoothstep(.18,.88,duty)+.35*interior)*mix(.55,1.55,heat)*mix(.12,1.,warming);
hot+=level*(.04+.04*sin(t*2.1)+.012*sin(t*19.+q.y*8.));
float filament=m*band;
float energy=mix(.45,1.,warming)*(1.+level*.12);
float halfWidth=max(duty*rowWidth(index)*.5,.001),barDist=abs(fract((.875-q.y)/.75*lines)-.5);
float core=pow(1.-smoothstep(0.,halfWidth,barDist),.6);
vec3 barColor=mix(mix(vec3(.7804,.2,.1098),ink,smoothstep(0.,.45,hot)),vec3(.9686,.8235,.6863),smoothstep(.45,1.,hot));
vec3 light=barColor*filament*mix(.58,1.18,core)*energy;
// Reference optics: six symmetric horizontal taps, two six-direction rings,
// and a broad vertical maroon ambient field. All offsets use logo units.
float streakSpan=max(streak*.45,.02),streakAccum=0.;
for(int i=1;i<=6;i++){
  float f=float(i)/6.,dx=f*f*streakSpan*.75,w=exp(-f*2.6);
  streakAccum+=(sampleMask(q+vec2(dx,0.))+sampleMask(q-vec2(dx,0.)))*w;
}
streakAccum/=3.2;
float streakProfile=mix(filament,.45,.35);
vec3 streakColor=mix(vec3(.7804,.2,.1098),ink,.38)*streakAccum*streakProfile*glow*warming*.72;
float bloomAccum=0.;
for(int i=0;i<6;i++){
  float angle=float(i)*1.0471975;vec2 dir=vec2(cos(angle),sin(angle))*.75;
  bloomAccum+=sampleMask(q+dir*.035)*.65+sampleMask(q+dir*.095)*.35;
}
bloomAccum/=6.;
vec3 bloomColor=mix(vec3(.7804,.2,.1098),ink,.48)*bloomAccum*(1.-filament)*glow*warming*.85;
vec2 ambientCoord=(q-.5)/(.75*vec2(1.25,2.25));
float ambientFalloff=exp(-dot(ambientCoord,ambientCoord)*1.3);
float frameVignette=1.-smoothstep(.5,.98,max(abs(uv.x-.5)*2.,abs(uv.y-.5)*2.));
vec3 ambientColor=vec3(.1019608,.0156863,.0078431)*ambientFalloff*frameVignette*1.15*warming*ambient;
light+=streakColor+bloomColor+ambientColor;
light*=1.+(hash(gl_FragCoord.xy+floor(t*12.)*level)-.5)*grain*.6;
float pale=step(.5,dot(bg,vec3(.333333)));
float haloCoverage=(bloomAccum*glow*.20+streakAccum*glow*.06+ambientFalloff*ambient*.06)*warming;
vec3 c=bg*(1.-pale*clamp(filament*.95+haloCoverage,0.,1.))+light*(1.-.58*pale);
float vignette=1.-.3*length(uv-.5)*(1.-pale);c*=vignette;
c+=vec3((hash(gl_FragCoord.xy)-.5)*grain*.018);gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;
  let program, buffer, textures = [], shaders = [], uniforms = {};
  function setup() {
    shaders = [vertex,fragment].map((source,i) => { const shader=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));return shader; });
    program=gl.createProgram();shaders.forEach(s=>gl.attachShader(program,s));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
    buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
    const p=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
    for(const name of ['res','mask','size','lines','thickness','taper','entrance','introDuration','rowStagger','heat','glow','streak','ambient','grain','distortion','t','level','ink','bg']) uniforms[name]=gl.getUniformLocation(program,name);
    textures=[0].map(i=>{gl.activeTexture(gl.TEXTURE0+i);const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));return texture;});
    gl.uniform1i(uniforms.mask,0);root.dataset.renderer='WebGL';
  }
  function loadImage() {
    const version=++generation; loaded=false;
    if(!config.image) {root.dataset.asset='empty';request();return;}
    const image=new Image();image.onload=()=>{
      if(!alive||version!==generation)return;
      const board=document.createElement('canvas');board.width=board.height=512;const ctx=board.getContext('2d',{willReadFrequently:true});
      const ratio=Math.min(384/image.naturalWidth,384/image.naturalHeight);ctx.drawImage(image,(512-image.naturalWidth*ratio)/2,(512-image.naturalHeight*ratio)/2,image.naturalWidth*ratio,image.naturalHeight*ratio);
      const pixels=ctx.getImageData(0,0,512,512);for(let i=0;i<pixels.data.length;i+=4){const alpha=pixels.data[i+3]/255;const v=alpha*(1-(pixels.data[i]*.2126+pixels.data[i+1]*.7152+pixels.data[i+2]*.0722)/255)*255;pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=v;pixels.data[i+3]=255;}ctx.putImageData(pixels,0,0);
      gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,textures[0]);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,board);
      loaded=true;last=0;root.dataset.asset='ready';request();
    };image.onerror=()=>{if(alive&&version===generation){root.dataset.asset='error';state('asset-error');}};image.src=config.image;
  }
  function draw() {
    if(!alive||gl.isContextLost())return;
    const rect=root.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,2);const w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);gl.useProgram(program);gl.uniform2f(uniforms.res,w,h);
    for(const key of ['size','thickness','taper','heat','glow','streak','ambient','grain','distortion'])gl.uniform1f(uniforms[key],config[key]/100);
    gl.uniform1f(uniforms.lines,Math.round(config.lines));gl.uniform1f(uniforms.entrance,entrance);gl.uniform1f(uniforms.t,time);gl.uniform1f(uniforms.level,level);
    gl.uniform1f(uniforms.introDuration,config.entryDuration/1000);gl.uniform1f(uniforms.rowStagger,config.rowStagger/100);
    for(const [name,key] of [['ink','color'],['bg','background']]){const hex=config[key];gl.uniform3f(uniforms[name],parseInt(hex.slice(1,3),16)/255,parseInt(hex.slice(3,5),16)/255,parseInt(hex.slice(5,7),16)/255);}
    gl.drawArrays(gl.TRIANGLES,0,6);root.dataset.frame=String(++frame);
  }
  function tick(now) {
    raf=0;if(!alive||!visible||document.hidden||gl.isContextLost())return;
    const dt=Math.min((now-(last||now))/1000,.05);last=now;
    if(media.matches){opening=false;entrance=1;level=active?1:0;time=0;state(active?'active':'idle');draw();return;}
    if(opening&&!loaded){last=0;draw();return;}
    if(opening){openingElapsed+=dt*1000;entrance=Math.min(1,openingElapsed/config.entryDuration);if(entrance===1)opening=false;}
    const target=active?1:0;level+=(target-level)*(1-Math.exp(-dt*(active?6:5)));
    if(active||level>.001)time+=dt*config.speed/100;
    if(!active&&level<.001){level=0;time=0;}
    state(opening?'opening':active?'heating':level>0?'cooling':'idle');
    if(opening||active||level>0)request();else last=0;draw();
  }
  function request(){if(!raf&&alive&&visible&&!document.hidden&&!gl.isContextLost())raf=requestAnimationFrame(tick);}
  function activate(){active=true;request();}
  function release(){active=false;request();}
  function open(){openingElapsed=0;entrance=media.matches?1:0;opening=!media.matches;last=0;state(opening?'opening':'idle');request();}
  function reset(){opening=false;entrance=1;openingElapsed=0;active=false;level=0;time=0;last=0;cancelAnimationFrame(raf);raf=0;state('idle');draw();}
  setup();loadImage();
  listen(root,'pointerenter',e=>{if(e.pointerType==='mouse')activate();});
  listen(root,'pointerdown',e=>{if(e.button===0)activate();});
  listen(root,'pointerleave',release);listen(root,'pointercancel',release);listen(window,'pointerup',release);
  listen(root,'keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();activate();}});
  listen(root,'keyup',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();release();}});
  listen(root,'blur',release);listen(window,'blur',reset);listen(media,'change',reset);
  listen(document,'visibilitychange',()=>{if(document.hidden)reset();else request();});
  listen(canvas,'webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);raf=0;loaded=false;root.dataset.renderer='lost';state('context-lost');});
  listen(canvas,'webglcontextrestored',()=>{if(alive){setup();loadImage();reset();}});
  const resize=new ResizeObserver(request);resize.observe(root);
  const intersection=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(!visible){active=false;level=0;time=0;last=0;cancelAnimationFrame(raf);raf=0;state(opening?'opening':'idle');draw();}else request();});intersection.observe(root);
  const api={
    update(next){if(!alive)return;const previous=config.image;config=normalize(next);if(previous!==config.image)loadImage();request();},
    getConfig:()=>({...config}),open,reset,
    destroy(){if(!alive)return;reset();alive=false;++generation;removers.splice(0).forEach(remove=>remove());resize.disconnect();intersection.disconnect();textures.forEach(t=>gl.deleteTexture(t));gl.deleteBuffer(buffer);gl.deleteProgram(program);shaders.forEach(s=>gl.deleteShader(s));originalTab===null?root.removeAttribute('tabindex'):root.setAttribute('tabindex',originalTab);root.dataset.renderer='destroyed';state('destroyed');delete root.libraryComponent;}
  };root.libraryComponent=api;state(opening?'opening':'idle');request();return api;
};
