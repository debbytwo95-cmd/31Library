/* Heater Logo — independent WebGL renderer; no Unicorn runtime required. */
window.mountHeaterLogo = function mountHeaterLogo(root, options = {}) {
  root.libraryComponent?.destroy();
  const defaults = { size:78, lines:23, thickness:88, taper:28, entryDuration:1600, entrance:true, heat:100, glow:85, grain:18, distortion:35, speed:100, color:'#ff6529', background:'#080302', image:'' };
  let config = {...defaults, ...options}, alive = true, active = false, visible = true, level = 0, time = 0, raf = 0, last = 0, frame = 0, loaded = false, generation = 0;
  const canvas = root.querySelector('canvas') || root.appendChild(document.createElement('canvas'));
  const gl = canvas.getContext('webgl', {alpha:false, antialias:false, preserveDrawingBuffer:true});
  const removers = [], media = matchMedia('(prefers-reduced-motion: reduce)');
  const originalTab = root.getAttribute('tabindex'); root.tabIndex = 0;
  const listen = (target, type, fn) => { target.addEventListener(type, fn); removers.push(() => target.removeEventListener(type, fn)); };
  const numeric = {size:[20,82], lines:[8,48], thickness:[25,95], taper:[10,100], entryDuration:[400,4000], heat:[20,180], glow:[0,150], grain:[0,50], distortion:[0,100], speed:[20,200]};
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
uniform vec2 res;uniform sampler2D mask;uniform sampler2D soft;uniform sampler2D halo;
uniform float size,lines,thickness,taper,entrance,heat,glow,grain,distortion,t,level;uniform vec3 ink,bg;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float sampleMask(vec2 p){return texture2D(mask,clamp(p,0.,1.)).r*step(0.,p.x)*step(p.x,1.)*step(0.,p.y)*step(p.y,1.);}
float rowIndex(float y){return clamp(floor((.875-y)/.75*lines),0.,lines-1.);}
float rowLight(float index){return smoothstep(0.,1.5,entrance*(lines+1.5)-clamp(index,0.,lines-1.));}
float stripe(float y){
  float row=(.875-y)/.75*lines,index=rowIndex(y);
  float duty=mix(thickness,thickness*taper,index/max(1.,lines-1.));
  return (1.-smoothstep(duty*.5-.025,duty*.5+.025,abs(fract(row)-.5)))*rowLight(index);
}
void main(){
vec2 uv=gl_FragCoord.xy/res;float side=min(res.x,res.y)*size;
vec2 q=(gl_FragCoord.xy-res*.5)/side+.5;
    float warp=sin(q.y*48.+t*2.7)*sin(q.y*13.-t)*.003*distortion*level*step(.001,t);
q.x+=warp;
float m=sampleMask(q),index=rowIndex(q.y),gate=rowLight(index);
float band=stripe(q.y);
float hot=clamp(.34+q.y*.72+.16*exp(-pow((q.y-.72-.10*sin(t*.8))*3.,2.)),0.,1.);
hot+=level*(.08+.09*sin(t*2.1)+.025*sin(t*19.+q.y*8.));
float filament=m*band;float edge=m*(1.-band)*.045*gate;
float ghosts=0.;for(int i=1;i<=4;i++){float f=float(i);ghosts+=sampleMask(q+vec2(sin(f*1.8)*.005,f*.008))*stripe(q.y+f*.008)*(.11/f);}
float glowGate=gate*.7+rowLight(index-1.)*.15+rowLight(index+1.)*.15;
float s=texture2D(soft,clamp(q,0.,1.)).r*glowGate;float h=texture2D(halo,clamp(q,0.,1.)).r*glowGate;
float energy=heat*(.86+level*.28);vec3 orange=ink*1.7;vec3 white=vec3(1.,.88,.60);
vec3 light=mix(orange,white,smoothstep(.65,1.05,hot*energy))*filament*energy*(.25+hot*1.2);
light+=ink*(edge+ghosts)*energy;light+=ink*(s*.36+h*.9)*glow*energy;
light+=ink*h*.07*glow;light*=1.+(hash(gl_FragCoord.xy+floor(t*12.)*level)-.5)*grain*.6;
float pale=step(.5,dot(bg,vec3(.333333)));
vec3 c=bg*(1.-pale*clamp(filament*.95+edge*4.+s*.10+h*.16,0.,1.))+light*(1.-.58*pale);
float vignette=1.-.3*length(uv-.5)*(1.-pale);c*=vignette;
c+=vec3((hash(gl_FragCoord.xy)-.5)*grain*.018);gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;
  let program, buffer, textures = [], shaders = [], uniforms = {};
  function setup() {
    shaders = [vertex,fragment].map((source,i) => { const shader=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(shader,source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));return shader; });
    program=gl.createProgram();shaders.forEach(s=>gl.attachShader(program,s));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
    buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);
    const p=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
    for(const name of ['res','mask','soft','halo','size','lines','thickness','taper','entrance','heat','glow','grain','distortion','t','level','ink','bg']) uniforms[name]=gl.getUniformLocation(program,name);
    textures=[0,1,2].map(i=>{gl.activeTexture(gl.TEXTURE0+i);const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));return texture;});
    ['mask','soft','halo'].forEach((name,i)=>gl.uniform1i(uniforms[name],i));root.dataset.renderer='WebGL';
  }
  function loadImage() {
    const version=++generation; loaded=false;
    if(!config.image) {root.dataset.asset='empty';request();return;}
    const image=new Image();image.onload=()=>{
      if(!alive||version!==generation)return;
      const board=document.createElement('canvas');board.width=board.height=512;const ctx=board.getContext('2d',{willReadFrequently:true});
      const ratio=Math.min(384/image.naturalWidth,384/image.naturalHeight);ctx.drawImage(image,(512-image.naturalWidth*ratio)/2,(512-image.naturalHeight*ratio)/2,image.naturalWidth*ratio,image.naturalHeight*ratio);
      const pixels=ctx.getImageData(0,0,512,512);for(let i=0;i<pixels.data.length;i+=4){const alpha=pixels.data[i+3]/255;const v=alpha*(1-(pixels.data[i]*.2126+pixels.data[i+1]*.7152+pixels.data[i+2]*.0722)/255)*255;pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=v;pixels.data[i+3]=255;}ctx.putImageData(pixels,0,0);
      [0,3,25].forEach((blur,i)=>{const target=document.createElement('canvas');target.width=target.height=512;const c=target.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,512,512);c.filter='blur('+blur+'px)';c.drawImage(board,0,0);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures[i]);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,target);});
      loaded=true;last=0;root.dataset.asset='ready';request();
    };image.onerror=()=>{if(alive&&version===generation){root.dataset.asset='error';state('asset-error');}};image.src=config.image;
  }
  function draw() {
    if(!alive||gl.isContextLost())return;
    const rect=root.getBoundingClientRect(), dpr=Math.min(devicePixelRatio||1,2);const w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);gl.useProgram(program);gl.uniform2f(uniforms.res,w,h);
    for(const key of ['size','thickness','taper','heat','glow','grain','distortion'])gl.uniform1f(uniforms[key],config[key]/100);
    gl.uniform1f(uniforms.lines,Math.round(config.lines));gl.uniform1f(uniforms.entrance,entrance);gl.uniform1f(uniforms.t,time);gl.uniform1f(uniforms.level,level);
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
