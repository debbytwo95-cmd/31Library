# Horizon Glow · 地平线辉光

组件：horizon-glow

将此 Markdown 文件作为附件上传给 Agent，并在对话中说明目标页面及修改需求。下方代码包含导出时的当前参数，仅包含组件本身。

## 接入方式

代码按 HTML、CSS、JavaScript 标注分区。将完整 HTML 容器放入目标页面，CSS 引入一次，JavaScript 在容器之后执行。

## 当前参数与行为

```text
实现 Horizon Glow · 地平线辉光：用原生 JavaScript 与 WebGL2（GLSL ES 3.00）制作可独立复用的背景动效，接入现有 Vue 3 + Vite 工作台。画面：深蓝近黑的背景，光源藏在画面下方微弯的黑色地平线后。指针越靠近地平线中央，光源越大、星云越亮，横向光晕越厚；移远后逐渐暗下。画面中不含文字。交互：接近度 near = 1 − min(1, 指针到光源(50%, horizon+0.3%)的像素距离 ÷ 画面对角线)，不低于 rest；没有指针时等于 rest。三个进度分别为 near^(1+4×curve)，curve 取 beamCurve、nebulaCurve、flareCurve 的百分比。每个 60Hz 帧走完剩余距离的 follow，按实际帧间隔换算。以下图层在一个全屏片元着色器内由下至上合成，纵坐标距顶部计算：1) 黑色背景。2) 点光（Add），位于 50%/(horizon+0.1%)，颜色 #6619ff：b = beamScale×进度×0.25 ÷ 距离（x 乘画面宽高比），亮度 mix(b, b², 0.5)，结果取 tanh。3) 星云（Add），位于 50%/horizon：圆形范围半径 nebulaSize×画面高度，遮罩 smoothstep(0.1, 0.75, 1−距离/半径)。视线从 z=−3 出发步进 40 次、总长 1，起点按 interleaved gradient noise 抖动；采样坐标乘 mix(2, 8, nebulaScale)，沿 +Z 以 time×0.05 前进。密度为三层 dot noise（两个无理旋转矩阵的 cos/sin 点积，层间旋转并放大 2.2、2.6 倍），振幅 mix(0.4, 2.4, nebulaAmplitude)。Base #c29cff 与 Emission #535353 在 OKLab 中取中点，经余弦色板着色；增益 mix(2, 6, nebulaBrightness×进度)，透射率 exp(−20×密度×步长)，最后做 ACES 色调映射。time 每帧增加 nebulaSpeed。4) 地平线剪影（Normal）：黑色椭圆，顶点位于 50%/horizon，宽 horizonWidth×画面宽度，宽高比 2.7396，边缘做 1px 抗锯齿。5) 横向光晕（Screen，不透明度 flareOpacity），位于 53%/(horizon+0.3%)，颜色 #1f1b8c：厚度 flareThickness×进度×0.25 ÷ smoothstep(0, 0.4, 纵向距离+0.02)，乘 (1−纵向距离)²，再乘长度衰减 1−smoothstep(0, flareLength, 横向距离)，结果取 tanh。6) 渐变映射：smoothstep(0, 1, 明度) 作为位置，在 0 / 18.1 / 36.6 / 53.8 / 70 / 85 / 100% 七个色标 stop0–stop6 之间用 OKLab 插值，并加入 ±0.5/255 的抖动消除色带。当前参数 {"rest":100,"follow":25,"beamScale":94,"beamCurve":75,"nebulaBrightness":39,"nebulaCurve":29,"nebulaScale":65,"nebulaAmplitude":75,"nebulaSize":50,"nebulaSpeed":20,"flareThickness":120,"flareCurve":125,"flareLength":55,"flareOpacity":40,"horizon":77.6,"horizonWidth":152.9,"stop0":"#00070f","stop1":"#002651","stop2":"#00478c","stop3":"#006dd3","stop4":"#459aff","stop5":"#9cc7ff","stop6":"#e8f2ff","autoplay":true}；除颜色和 autoplay 外均为百分比。行为：autoplay 控制没有指针时星云是否继续流动。索引封面 autoplay=false、rest=80、horizon=62，只在真实鼠标移入时运动，移出后光照平滑回落并静止。触屏按住时跟随，抬起、取消或窗口失焦后回到静置状态，仍允许纵向滚动。页面隐藏或离开视口时暂停；减少动态效果时星云静止、光照直接到位。不加入自动演示、虚拟光标或模拟输入。渲染像素比不超过 1.5。mountHorizonGlow(root, config) 返回 update、getConfig、getLight、reset、replay、play、pause、destroy；多个实例互不影响，销毁时释放 RAF、事件、观察器、缓冲、程序与 WebGL 上下文，并支持上下文丢失后恢复。独立代码只包含 .library-horizon-glow 容器、隔离 CSS 和初始化，不依赖图片、字体或网络。完成后在真实浏览器中验证指针靠近、远离、移出、触屏、参数、重置、减少动态效果和双实例。
```

## 组件代码

```html
<!-- HTML：放入目标页面；每个实例保持完整容器 -->
<div class="library-horizon-glow" role="group" aria-label="地平线辉光：指针越靠近地平线中央，光源、星云与光晕越亮"></div>

<!-- CSS：引入一次 -->
<style>
.library-horizon-glow{position:relative;isolation:isolate;overflow:hidden;width:100%;height:100%;min-width:0;min-height:280px;aspect-ratio:8/5;background:var(--horizon-background,#00070f);touch-action:pan-y}
.library-horizon-glow>canvas{position:absolute;inset:0;display:block;width:100%;height:100%;pointer-events:none}
.library-horizon-glow:focus-visible{outline:2px solid #459aff;outline-offset:-4px}
.library-horizon-glow>.horizon-fallback{position:relative;margin:0;padding:24px;color:#7d8a99;font:14px/1.6 system-ui}

</style>

<!-- JavaScript：在结构之后初始化，重复执行会先清理旧实例 -->
<script>
(() => {
const mountHorizonGlow = function mountHorizonGlow(root, options = {}) {
  root.libraryComponent?.destroy();
  const defaults = {
    rest:41, follow:25,
    beamScale:95, beamCurve:75,
    nebulaBrightness:38, nebulaCurve:29, nebulaScale:65, nebulaAmplitude:75, nebulaSize:50, nebulaSpeed:20,
    flareThickness:120, flareCurve:125, flareLength:55, flareOpacity:40,
    horizon:77.7, horizonWidth:152.9,
    stop0:'#00070f', stop1:'#002651', stop2:'#00478c', stop3:'#006dd3', stop4:'#459aff', stop5:'#9cc7ff', stop6:'#e8f2ff',
    autoplay:true
  };
  const limits = {
    rest:[0,100], follow:[2,100],
    beamScale:[0,150], beamCurve:[0,200],
    nebulaBrightness:[0,100], nebulaCurve:[0,200], nebulaScale:[0,100], nebulaAmplitude:[0,100], nebulaSize:[0,100], nebulaSpeed:[0,100],
    flareThickness:[0,200], flareCurve:[0,200], flareLength:[0,150], flareOpacity:[0,100],
    horizon:[40,95], horizonWidth:[100,400]
  };
  const colorKeys = ['stop0','stop1','stop2','stop3','stop4','stop5','stop6'];
  const stopPositions = [0,.181,.366,.538,.7,.85,1];
  // Scene values that are not exposed as workbench controls. Vertical offsets are relative to the horizon line.
  const scene = {
    beam:{color:'#6619ff', offset:.001}, flare:{color:'#1f1b8c', offset:.003, shift:.03},
    nebula:{base:'#c29cff', emission:'#535353', amount:.5}, light:{x:.5, offset:.003}, silhouetteAspect:2.7396
  };
  let config = {...defaults}, disposed = false, lost = false, raf = 0, last = 0, lastRender = 0, frame = 0, clock = 0;
  let paused = false, visible = true, active = false, touchId = null, pointer = null;
  // Eased 0–1 progress of the three pointer-driven values.
  let light = {beam:0, nebula:0, flare:0};
  const originalTab = root.getAttribute('tabindex'); root.tabIndex = 0;
  const media = matchMedia('(prefers-reduced-motion: reduce)'), listeners = [];
  const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true'); root.append(canvas);
  let gl, program, vao, buffer, locations = {};

  const vertex = `#version 300 es
in vec2 position;
void main(){gl_Position=vec4(position,0.,1.);}`;

  const fragment = `#version 300 es
precision highp float;precision highp int;
out vec4 fragColor;
uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uBeamPos,uNebulaPos,uFlarePos;
uniform vec3 uBeamColor,uFlareColor,uNebulaTint;
uniform float uBeamScale,uNebulaBrightness,uNebulaScale,uNebulaAmplitude,uNebulaSize,uNebulaAmount;
uniform float uFlareThickness,uFlareLength,uFlareOpacity;
uniform vec3 uHorizon;            // top y, radius x, radius y in pixels
uniform vec3 uStops[7];
uniform float uStopAt[7];
const float TAU=6.28318530718;
const int STEPS=40;

float hash(vec2 p){uvec2 v=floatBitsToUint(p)*1664525u+1013904223u;v.x+=v.y*v.y*1664525u+1013904223u;v.y+=v.x*v.x*1664525u+1013904223u;v^=v>>16;v.x+=v.y*v.y*1664525u+1013904223u;v.y+=v.x*v.x*1664525u+1013904223u;return float(v.x^v.y)/4294967295.;}
float luma(vec3 c){return dot(c,vec3(.299,.587,.114));}

// Point light: inverse distance, half blended towards its square.
vec3 pointBeam(vec2 uv,vec2 aspect){
  float b=uBeamScale*.25/max(1e-4,distance(uv*aspect,uBeamPos*aspect));
  return tanh(min(mix(b,b*b,.5)*uBeamColor,40.));
}
// Horizontal flare: an intensity ridge on the line, faded along its length from a centre slightly right of the light.
vec3 lineFlare(vec2 uv){
  vec2 d=abs(uv-uFlarePos);
  float b=uFlareThickness*.25/max(1e-4,smoothstep(0.,.4,d.y+.02));
  b*=(1.-d.y)*(1.-d.y)*(1.-smoothstep(0.,uFlareLength,d.x));
  return tanh(min(b*uFlareColor,40.));
}

// Gyroid-like dot noise on two irrational rotations, three octaves.
const mat3 GA=mat3(-.571464913,.814921382,.096597072,-.278044873,-.303026659,.911518454,.772087367,.494042493,.399753815);
const mat3 GB=mat3(-.924648,-.449886,1.249265,1.318571,-.490308,.800377,.156297,1.474868,.646816);
const mat3 R1=mat3(-.57,.81,.10,-.28,-.30,.91,.77,.49,.40);
const mat3 R2=mat3(.1746,-.6561,.7314,.9452,.3072,.0211,-.2389,.6865,.6863);
float dotNoise(vec3 p){return dot(cos(GA*p),sin(GB*p));}
float density(vec3 q,float amp){
  float n=dotNoise(q*vec3(1.6,.8,1.1))-.2,d=amp*n,v=d*.5+.5,sum=max(0.,v)*amp;
  q=R1*(q*vec3(.8,1.6,.9))*2.2+vec3(1.025,.575,.425);amp*=.5+.25*n;
  n=dotNoise(q)-.2;d+=amp*n;v=d*.5+.5;sum+=v*v*amp;
  q=R2*(q*vec3(1.6,.8,1.1))*2.6+vec3(2.05,1.15,.85);amp*=.5+.5*abs(n);
  n=dotNoise(q)+.2;d+=amp*n;v=d*.5+.5;sum+=v*v*amp;
  return sum;
}
vec3 filmic(vec3 x){return x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);}

vec3 nebula(vec2 uv,vec2 aspect){
  vec2 p=(uv-uNebulaPos)*aspect;
  float mask=smoothstep(.1,uNebulaAmount*1.5,1.-length(p)/max(1e-4,uNebulaSize*mix(.8,1.2,uNebulaAmount)));
  if(mask<=0.)return vec3(0.);
  float stepSize=1./float(STEPS),scale=mix(2.,8.,uNebulaScale),amp=mix(.4,2.4,uNebulaAmplitude);
  float gain=-stepSize*mix(2.,6.,uNebulaBrightness),through=1.,glow=0.;
  float t=stepSize*.999*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec3 direction=normalize(vec3(p,1.)),origin=vec3(uNebulaPos,-3.)*scale+vec3(0.,0.,uTime*.05),ray=direction*scale,color=vec3(0.);
  int misses=0;bool hit=false;
  for(int i=0;i<STEPS;i++){
    if(through<.01||t>1.||glow>.33||(!hit&&misses>20))break;
    float d=density(origin+ray*t,amp)*smoothstep(0.,1.,direction.z*t)*(1.-t*t);
    if(d>1e-4){
      float a=smoothstep(0.,1.,.25/d);
      vec3 tint=uNebulaTint+uNebulaTint*cos(TAU*(vec3(.5,1.,1.5)*a+vec3(.5,0.,-.5)));
      vec3 add=tint*a*d*through*gain;
      color+=add;glow+=abs(luma(add));through*=exp(-d*stepSize*20.);misses=0;hit=true;
    }else misses++;
    t+=stepSize;
  }
  return filmic(color*mask);
}

// Coverage of the dark body below the horizon, anti-aliased over one pixel.
float silhouette(vec2 fragTop){
  vec2 r=uHorizon.yz,p=(fragTop-vec2(uResolution.x*.5,uHorizon.x+r.y))/r;
  float k=length(p),g=max(1e-6,length(p/r)/max(k,1e-6));
  return clamp(.5-(k-1.)/g,0.,1.);
}

vec3 cubeRoot(vec3 v){return sign(v)*pow(abs(v),vec3(1./3.));}
vec3 mixOklab(vec3 a,vec3 b,float t){
  const mat3 toLms=mat3(.4121656120,.2118591070,.0883097947,.5362752080,.6807189584,.2818474174,.0514575653,.1074065790,.6302613616);
  const mat3 toRgb=mat3(4.0767245293,-1.2681437731,-.0041119885,-3.3072168827,2.6093323231,-.7034763098,.2307590544,-.3411344290,1.7068625689);
  vec3 lms=mix(cubeRoot(toLms*pow(a,vec3(2.2))),cubeRoot(toLms*pow(b,vec3(2.2))),t)*(1.+.02*t*(1.-t));
  return pow(max(toRgb*(lms*lms*lms),0.),vec3(1./2.2));
}
vec3 gradient(float x){
  for(int i=0;i<6;i++)if(x<=uStopAt[i+1])return mixOklab(uStops[i],uStops[i+1],clamp((x-uStopAt[i])/max(1e-4,uStopAt[i+1]-uStopAt[i]),0.,1.));
  return uStops[6];
}

void main(){
  vec2 uv=gl_FragCoord.xy/uResolution,aspect=vec2(uResolution.x/uResolution.y,1.);
  float grain=(hash(gl_FragCoord.xy)-.5)/255.;
  vec3 color=pointBeam(uv,aspect)+grain;                                   // Add
  color+=nebula(uv,aspect);                                                // Add
  color*=1.-silhouette(vec2(gl_FragCoord.x,uResolution.y-gl_FragCoord.y)); // black body, Normal
  vec3 flare=lineFlare(uv)+grain;
  color=mix(color,1.-(1.-flare)*(1.-color),uFlareOpacity);                 // Screen
  fragColor=vec4(gradient(smoothstep(0.,1.,luma(color)))+grain,1.);
}`;

  function listen(target, type, handler, settings) { target.addEventListener(type, handler, settings); listeners.push(() => target.removeEventListener(type, handler, settings)); }
  const rgb = hex => [1,3,5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  // Midpoint of the two nebula colours in OKLab, shared by every ray sample.
  function nebulaTint() {
    const m1 = [.4121656120,.5362752080,.0514575653,.2118591070,.6807189584,.1074065790,.0883097947,.2818474174,.6302613616];
    const m2 = [4.0767245293,-3.3072168827,.2307590544,-1.2681437731,2.6093323231,-.3411344290,-.0041119885,-.7034763098,1.7068625689];
    const apply = (m, v) => [0,3,6].map(i => m[i] * v[0] + m[i + 1] * v[1] + m[i + 2] * v[2]);
    const a = apply(m1, rgb(scene.nebula.emission)).map(Math.cbrt), b = apply(m1, rgb(scene.nebula.base)).map(Math.cbrt);
    return apply(m2, a.map((v, i) => ((v + b[i]) / 2 * 1.00625) ** 3));
  }
  const tint = nebulaTint();

  function fallback(message) {
    let note = root.querySelector('.horizon-fallback');
    if (!message) { note?.remove(); return; }
    if (!note) { note = document.createElement('p'); note.className = 'horizon-fallback'; note.setAttribute('role', 'status'); root.append(note); }
    note.textContent = message;
  }
  function compile(type, source) {
    const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { const log = gl.getShaderInfoLog(shader); gl.deleteShader(shader); throw new Error(log || 'shader'); }
    return shader;
  }
  function setup() {
    gl = canvas.getContext('webgl2', {alpha:false, antialias:false, depth:false, stencil:false, powerPreference:'high-performance'});
    if (!gl) { root.dataset.renderer = 'none'; fallback('当前浏览器不支持 WebGL2，无法显示地平线辉光。'); return; }
    try {
      const vs = compile(gl.VERTEX_SHADER, vertex), fs = compile(gl.FRAGMENT_SHADER, fragment);
      program = gl.createProgram(); gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
      gl.deleteShader(vs); gl.deleteShader(fs);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'program');
    } catch (error) {
      if (gl.isContextLost()) return;
      root.dataset.renderer = 'error'; gl = null; fallback('着色器初始化失败。'); console.error('Horizon Glow:', error.message); return;
    }
    locations = {};
    for (let i = 0, count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i < count; i++) {
      const {name} = gl.getActiveUniform(program, i); locations[name.replace('[0]', '')] = gl.getUniformLocation(program, name);
    }
    vao = gl.createVertexArray(); buffer = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
    const slot = gl.getAttribLocation(program, 'position'); gl.enableVertexAttribArray(slot); gl.vertexAttribPointer(slot, 2, gl.FLOAT, false, 0, 0);
    root.dataset.renderer = 'WebGL'; fallback('');
  }
  function release() {
    if (!gl) return;
    gl.deleteProgram(program); gl.deleteBuffer(buffer); gl.deleteVertexArray(vao); program = buffer = vao = null;
  }

  // Linear closeness to the light (1 at the light, 0 one canvas diagonal away), never below the resting level.
  function closeness() {
    const rest = config.rest / 100; if (!pointer) return rest;
    const rect = root.getBoundingClientRect(), lightY = config.horizon / 100 + scene.light.offset;
    const dx = (pointer[0] - scene.light.x) * rect.width, dy = (pointer[1] - lightY) * rect.height;
    return Math.max(rest, 1 - Math.min(1, Math.hypot(dx, dy) / Math.max(1, Math.hypot(rect.width, rect.height))));
  }
  function targets() {
    const near = closeness();
    return {beam:near ** (1 + config.beamCurve / 25), nebula:near ** (1 + config.nebulaCurve / 25), flare:near ** (1 + config.flareCurve / 25)};
  }
  function ease(dt) {
    // `follow` is the share of the remaining distance covered per 60 Hz frame.
    const goal = targets(), k = dt === Infinity ? 1 : 1 - (1 - config.follow / 100) ** (dt * 60); let moving = false;
    Object.keys(goal).forEach(key => {
      const gap = goal[key] - light[key];
      if (Math.abs(gap) < 1e-4 || k === 1) light[key] = goal[key]; else { light[key] += gap * k; moving = true; }
    });
    return moving;
  }

  function resize() {
    const width = root.clientWidth, height = root.clientHeight; if (!width || !height) return false;
    let ratio = Math.min(1.5, devicePixelRatio || 1);
    ratio *= Math.min(1, Math.sqrt(2.6e6 / (width * height * ratio * ratio)));
    const w = Math.max(1, Math.round(width * ratio)), h = Math.max(1, Math.round(height * ratio));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    return true;
  }
  function draw() {
    if (disposed || lost || !gl || !program || !resize()) return;
    const W = canvas.width, H = canvas.height, c = config, u = locations, horizon = c.horizon / 100, rx = c.horizonWidth / 200 * W;
    gl.viewport(0, 0, W, H); gl.useProgram(program); gl.bindVertexArray(vao);
    gl.uniform2f(u.uResolution, W, H); gl.uniform1f(u.uTime, clock * 60 * c.nebulaSpeed / 100);
    gl.uniform2f(u.uBeamPos, .5, 1 - horizon - scene.beam.offset); gl.uniform2f(u.uNebulaPos, .5, 1 - horizon); gl.uniform2f(u.uFlarePos, .5 + scene.flare.shift, 1 - horizon - scene.flare.offset);
    gl.uniform3fv(u.uBeamColor, rgb(scene.beam.color)); gl.uniform3fv(u.uFlareColor, rgb(scene.flare.color)); gl.uniform3fv(u.uNebulaTint, tint);
    gl.uniform1f(u.uBeamScale, c.beamScale / 100 * light.beam);
    gl.uniform1f(u.uNebulaBrightness, c.nebulaBrightness / 100 * light.nebula); gl.uniform1f(u.uNebulaScale, c.nebulaScale / 100);
    gl.uniform1f(u.uNebulaAmplitude, c.nebulaAmplitude / 100); gl.uniform1f(u.uNebulaSize, c.nebulaSize / 100); gl.uniform1f(u.uNebulaAmount, scene.nebula.amount);
    gl.uniform1f(u.uFlareThickness, c.flareThickness / 100 * light.flare); gl.uniform1f(u.uFlareLength, Math.max(.001, c.flareLength / 100)); gl.uniform1f(u.uFlareOpacity, c.flareOpacity / 100);
    gl.uniform3f(u.uHorizon, horizon * H, rx, rx / scene.silhouetteAspect);
    gl.uniform3fv(u.uStops, colorKeys.flatMap(key => rgb(c[key]))); gl.uniform1fv(u.uStopAt, stopPositions);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const running = isRunning();
    root.dataset.motion = active ? (media.matches ? 'reduced' : 'active') : (running ? 'running' : 'idle');
    root.dataset.running = String(running); root.dataset.time = clock.toFixed(4); root.dataset.light = light.beam.toFixed(4); root.dataset.frame = String(++frame);
  }

  const isRunning = () => !paused && config.autoplay && visible && !document.hidden && !media.matches && config.nebulaSpeed > 0;
  function tick(now) {
    raf = 0; if (disposed || lost || !gl || document.hidden || !visible) return;
    if (now - lastRender < 15.5) { raf = requestAnimationFrame(tick); return; }
    const dt = Math.min(.05, (now - last) / 1000); last = lastRender = now;
    const moving = ease(dt), flowing = isRunning() || ((active || moving) && config.nebulaSpeed > 0);
    if (flowing) clock += dt;
    draw(); if (moving || flowing) raf = requestAnimationFrame(tick);
  }
  function wake() {
    visible = onScreen();
    if (disposed || lost || !gl || document.hidden || !visible) return;
    // Reduced motion: the light still answers the pointer, but jumps to its value and the nebula stays frozen.
    if (media.matches) { cancelAnimationFrame(raf); raf = 0; ease(Infinity); draw(); return; }
    if (!raf) { last = performance.now(); lastRender = 0; raf = requestAnimationFrame(tick); }
  }
  function onScreen() {
    const rect = root.getBoundingClientRect();
    return root.isConnected && rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.right > 0 && rect.top < innerHeight && rect.left < innerWidth;
  }
  function point(event) {
    const rect = root.getBoundingClientRect();
    pointer = [(event.clientX - rect.left) / Math.max(1, rect.width), (event.clientY - rect.top) / Math.max(1, rect.height)].map(v => Math.max(0, Math.min(1, v)));
    if (config.autoplay) paused = false; active = true; wake();
  }
  function leave() { active = false; pointer = null; wake(); }
  function releaseTouch() { const id = touchId; touchId = null; if (id !== null && root.hasPointerCapture(id)) root.releasePointerCapture(id); }
  function initial() { clock = 0; pointer = null; active = false; ease(Infinity); }
  function reset() { if (disposed) return; releaseTouch(); paused = true; cancelAnimationFrame(raf); raf = 0; initial(); draw(); }
  function replay() { if (disposed) return; releaseTouch(); paused = false; initial(); draw(); wake(); }
  function play() { if (disposed) return; paused = false; wake(); }
  function pause() { if (disposed) return; paused = true; cancelAnimationFrame(raf); raf = 0; draw(); }
  function update(patch = {}) {
    if (disposed) return;
    Object.entries(patch).forEach(([key, value]) => {
      if (limits[key] && Number.isFinite(value)) config[key] = Math.max(limits[key][0], Math.min(limits[key][1], value));
      else if (colorKeys.includes(key) && /^#[\da-f]{6}$/i.test(value)) config[key] = value.toLowerCase();
      else if (key === 'autoplay' && typeof value === 'boolean') { config.autoplay = value; paused = !value; }
    });
    root.style.setProperty('--horizon-background', config.stop0); draw(); wake();
  }

  listen(root, 'pointerenter', event => { if (event.pointerType === 'mouse') point(event); });
  listen(root, 'pointermove', event => { if (event.pointerType === 'mouse' || event.pointerId === touchId) point(event); });
  listen(root, 'pointerdown', event => { if (event.button !== 0) return; if (event.pointerType !== 'mouse') { touchId = event.pointerId; root.setPointerCapture(touchId); } point(event); });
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

  function destroy() {
    if (disposed) return; cancelAnimationFrame(raf); raf = 0; releaseTouch(); disposed = true; resizer.disconnect(); viewport.disconnect(); listeners.splice(0).forEach(remove => remove());
    release(); gl?.getExtension('WEBGL_lose_context')?.loseContext(); gl = null; canvas.remove(); root.querySelector('.horizon-fallback')?.remove();
    if (originalTab === null) root.removeAttribute('tabindex'); else root.setAttribute('tabindex', originalTab);
    root.dataset.motion = 'destroyed'; if (root.libraryComponent === api) delete root.libraryComponent;
  }
  const api = {update, reset, replay, play, pause, destroy, getConfig:() => ({...config}), getLight:() => ({closeness:closeness(), ...light})};
  setup(); update(options); ease(Infinity); draw(); root.libraryComponent = api;
  return api;
};
document.querySelectorAll(".library-horizon-glow").forEach(root => mountHorizonGlow(root,{"rest":100,"follow":25,"beamScale":94,"beamCurve":75,"nebulaBrightness":39,"nebulaCurve":29,"nebulaScale":65,"nebulaAmplitude":75,"nebulaSize":50,"nebulaSpeed":20,"flareThickness":120,"flareCurve":125,"flareLength":55,"flareOpacity":40,"horizon":77.6,"horizonWidth":152.9,"stop0":"#00070f","stop1":"#002651","stop2":"#00478c","stop3":"#006dd3","stop4":"#459aff","stop5":"#9cc7ff","stop6":"#e8f2ff","autoplay":true}));
})();
</script>
```
