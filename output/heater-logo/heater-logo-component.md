# Heater Logo · 热光标志

组件：heater-logo

将此 Markdown 文件作为附件上传给 Agent，并在对话中说明目标页面及修改需求。下方代码包含导出时的当前参数，仅包含组件本身。

## 接入方式

代码按 HTML、CSS、JavaScript 标注分区。将完整 HTML 容器放入目标页面，CSS 引入一次，JavaScript 在容器之后执行。

## 当前参数与行为

```text
实现 Heater Logo · 热光标志背景。已核对 Aryna Livadari 的 Electric Heater Mark 控制项与着色器：https://www.unicorn.studio/dashboard/remix/5ci97b6SheXbBBMWLBh1。使用原生 WebGL 1，无第三方依赖；保留仓库 assets/icons/site-logo.png 的暗色实体、浅色镂空遮罩，同附代码文档内嵌同一图片，不自行绘制替代图标。
当前参数 {"size":76,"lines":37,"thickness":78,"taper":90,"entryDuration":900,"rowStagger":45,"entrance":true,"heat":140,"glow":110,"streak":65,"ambient":150,"grain":18,"distortion":35,"speed":100,"color":"#f16a39","background":"#080302"}。size为画幅占短边百分比，图片四周各留12.5%，有效标志高度为size的75%；lines为行数。thickness是参考粗细控制值%，基准占比=mix(.25,.92,thickness/100)；taper是渐变强度%，沿标志底到顶y计算targetDuty=mix(基准占比,mix(.14,.96,y),taper/100)。灯丝中心等距，宽度连续由上到下收窄，间隙逐渐扩大；用0.65px边缘抗锯齿。参考默认20行、thickness78、taper77，顶部和底部行中心占比约90.11%和30.13%。
entryDuration为入场总时长ms，rowStagger为错峰控制值%。令D=entryDuration/1000，rowGrow=min(.22,D*.25)，step=min(.15*rowStagger/100,max(D*.55-rowGrow,.01)/max(lines-1,1))，每行age=秒数-index*step。从上到下一节一节点燃：前60ms亮度smoothstep渐入；前160ms以26Hz伪随机值短暂闪烁并收敛；宽度从目标的14%开始，在age=.03秒后用rowGrow时长smoothstep长到100%。rowsEnd=(lines-1)*step+rowGrow，整体升温用smoothstep(rowsEnd*.35,D,秒数)，不让全部灯丝一出现就达到最终亮度。默认D=2.56秒、rowStagger82，行间隔约62.53ms，最后一行1.188秒点燃、1.438秒长齐，整体.4928秒开始升温、2.56秒完成。原WebGL2整数哈希适配为WebGL1哈希，随机闪烁样本不保证逐帧相同。
灯丝核心比边缘亮，粗段与内部更热，细段及轮廓偏暗红；余烬色#c7331c、中间色color（默认#f16a39）、高温色#f7d2af。光晕采用原参考三层采样：横向左右各6次，f=i/6，dx=f²*max(streak/100*.45,.02)标志宽度，权重exp(-2.6f)，总和/3.2，再乘mix(灯丝遮罩,.45,.35)、glow/100、升温曲线和.72；轮廓辉光在6个60°方向分别取3.5%和9.5%标志尺寸的遮罩，权重.65/.35、总和/6，乘(1-灯丝遮罩)、glow/100、升温曲线和.85；背后环境投光颜色#1a0402，坐标按标志宽1.25倍/高2.25倍归一化，exp(-1.3*距离平方)衰减，乘1.15、画框暗角、升温曲线和ambient/100。streak默认38%是横向拖光长度，glow默认78%是辉光强度，ambient默认100%是环境光相对原参考强度；光晕随热量平滑增强，不按行硬裁切，不添加向下重复描影。heat、grain、distortion、speed为百分比，background为十六进制颜色。浅色封面按同一光场做透明暖色叠加，保留可读性。
entrance默认true，图片就绪后只播放一次，结束后静止；open()从头重播，reset()取消并显示完整静止画面。封面传entrance:false，真实移入open()，移出reset()。鼠标移入升温，触屏或键盘Enter/空格按住升温，松开/取消冷却，允许页面纵向滚动；聚焦不触发。失焦、隐藏与reset取消动画，离开视口暂停RAF。prefers-reduced-motion直接显示完整静态标志。用户仅要求一次入场，不继承参考的Loop intro；不添加自动演示、虚拟光标、闲置循环或模拟输入。
复制专属HTML、隔离CSS与JS，调用mountHeaterLogo(root,config)，容器提供宽高。提供update/getConfig/open/reset/destroy；多实例独立，重挂载先销毁，清理事件、观察器、RAF与GPU资源，支持上下文恢复。不带公共导航、参数工作台或封面跳转，内嵌标志可离线运行。实际挂载后，在正常动态设置下验证入场点燃、细丝长粗、全部长齐、后续升温、完整结束、重播及取消，并验证减少动态效果、参数交付和双实例销毁。
```

## 组件代码

```html
<!-- HTML：放入目标页面；每个实例保持完整容器 -->
<div class="library-heater-logo" role="group" aria-label="热光标志：鼠标移入，触屏或键盘按住 Enter、空格升温"><canvas aria-hidden="true"></canvas></div>

<!-- CSS：引入一次 -->
<style>
.library-heater-logo{position:relative;isolation:isolate;overflow:hidden;width:100%;height:100%;min-height:260px;aspect-ratio:3/2;touch-action:pan-y;cursor:crosshair;background:#080302}
.library-heater-logo>canvas{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
.library-heater-logo:focus-visible{outline:2px solid #ff8a50;outline-offset:-5px}
.library-heater-logo>.heater-fallback{display:block;padding:24px;color:#888;font:14px/1.6 system-ui}

</style>

<!-- JavaScript：在结构之后初始化，重复执行会先清理旧实例 -->
<script>
(()=>{const mountHeaterLogo=function mountHeaterLogo(root, options = {}) {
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
};document.querySelectorAll(".library-heater-logo").forEach(root=>mountHeaterLogo(root,{"size":76,"lines":37,"thickness":78,"taper":90,"entryDuration":900,"rowStagger":45,"entrance":true,"heat":140,"glow":110,"streak":65,"ambient":150,"grain":18,"distortion":35,"speed":100,"color":"#f16a39","background":"#080302","image":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAC4AAAAuCAYAAABXuSs3AAAACXBIWXMAAAsTAAALEwEAmpwYAAAAAXNSR0IArs4c6QAAAARnQU1BAACxjwv8YQUAAAAOdEVYdFNvZnR3YXJlAEZpZ21hnrGWYwAAA3FJREFUeAHtmbFPGlEcx38PmqBJRWwcGCBhMwEHJ1OcamIEJ41GcDVWV6k6izB1QMVV2z8AjYmdlC5NF2mYHKRrSSApbpVqUhLp9X1fxdwdaM7zQC7hk1y4ey93fH+/+73f78GPkQqn0/VGktgkY3+niJiHnhFJks4Ys5wRWWOlUj4vn2O1E4fD4+juvtmQJFqmNoQ7M1mp/I794uBaCIdom+3mC2M0RG0M3kClcj0K8VYM9PW9fM8/pqjNYYw5rVZb1/V1Oc2cTo+H6OYHmYtRC1E1SiaDh8ykhTGpreO6EXwtTvFQcUlkQixkUjrCW01HeKt5QTpxu13k8/mot9dOl5dlKpfLdHqaedQz7Ha7uL9G7TlaeLTwYDBAi4sLNDLir5srFApC/ObmNj8v0kOCl5beiufgvAbunZkJkeHCd3a2KBSavXfe7XZTOOwWRkFAI/GYSya3xBt7CppjfG1t5UHRcmDA4eG+Ygyejcc3xPhTRQNNwiFkdfWdYgyxmEhs0fT0LM3PL9R5F/cEg+N314ODPhEaRqEpVHw+b93Y2FhAITaT+UbZbEYRs36/n05OPjd8JowOh0O6va9JeLFYpOXlFcWY2sPICDjkwhuBBRiNxuj8PCeE60WTcHwJjodAaKi9l8t9vzuHUTB+f/+AjEB3HkfM1kLI6/XS3JzSezBULjKXy4nDKHQLDwTGRaZRg0W7u/uB9vY+UjPRLbwRCAfEMOJfawXUi+69CoSpBaJ8T0wERKHKZk8Nydf3oVs4QmF42E8DAz7+OSLSmxwsVlTIZmHI7hB7FOxPjo/TinGU90Y1wAg0xXg8HlXkZ4QIhKopFgt1YwgXeVo0Ck3CXS63iF05qJTybez/Eh+suxcLthloEp5Op+uEY7OE0EBuxttAHldXTYQQDGwGmoSnUgdiZ6jeg8MYtUFyEoltahaaF2cksqr5Fw5S5Pr6hmHlvRGaheO148dBJLJyrwG1qomdY7Mrp+5/shDP8lSHTINdZKvo/AXXajrCW42ZhUt5MhloYvGOhOWITAbvSJxZuPpPZDqqMevVVTnf09Pr4FevyQRwRycvLn6mxOK02awxuJ/anNsGbQznokHLG7V/+vtfpapVqYva1PPwNBc9r2iJy3Hyji23J8q7uEO8r//MrUQpzzUccS1HpVLxq3zmH1epcpHH49evAAAAAElFTkSuQmCC"}));})();
</script>
```
