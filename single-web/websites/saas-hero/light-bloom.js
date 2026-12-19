/* 31Library · Light Bloom 边缘光晕 —— 组件脚本原样保留。
   仅改动末尾：不在这里自动挂载，改为导出 window.mountLightBloom，由 main.js 用导出时的参数挂载。 */
(() => {
const mountLightBloom = function mountLightBloom(root, options = {}) {
  const vertexSource = `
attribute vec2 a_pos;
void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;
  const fragmentSource = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2  uRes;
uniform float uTime;
uniform int   uStyle;        // 0 = bloom, 1 = shafts
uniform int   uDirection;    // 0 = bottom, 1 = top, 2 = left, 3 = right
uniform vec3  uBg;
uniform vec3  uBase;
uniform vec3  uAccent;
uniform float uRise;         // 0..1 how far up the frame the light climbs
uniform float uSpread;       // 0..1 lateral width
uniform float uOriginX;      // 0..1 screen x of the light source
uniform float uLift;         // 0..2 hover intensity lift
uniform float uShaftCount;
uniform float uShaftAmount;  // 0..1
uniform float uShaftDrift;
uniform float uGrain;        // 0..1
uniform float uVignette;     // 0..1

float h11(float x) { return fract(sin(x * 127.1) * 43758.5453123); }

float vn1(float x) {
    float i = floor(x);
    float f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(h11(i), h11(i + 1.0), f);
}

void main() {
    vec2 uv = gl_FragCoord.xy / uRes;         // y up from the bottom edge
    float aspect = uRes.x / uRes.y;
    float t = uTime;

    // Slow breathe so Speed maps to something visible in BOTH styles, not only
    // the one with drifting shafts (rule 1).
    float breathe = 1.0 + 0.06 * sin(t * 0.35);

    // Light origin sits just beyond the chosen edge; a deeper origin widens
    // the bloom. uDirection picks the edge, and which axis uOriginX tracks
    // the pointer along.
    float depth = mix(0.05, 1.20, uSpread);
    vec2 lp;
    float acrossUv;
    float edgeCoord;
    if (uDirection == 1) {
        lp = vec2(uOriginX, 1.0 + depth);
        acrossUv = uv.x;
        edgeCoord = 1.0 - uv.y;
    } else if (uDirection == 2) {
        lp = vec2(-depth / aspect, uOriginX);
        acrossUv = uv.y;
        edgeCoord = uv.x;
    } else if (uDirection == 3) {
        lp = vec2(1.0 + depth / aspect, uOriginX);
        acrossUv = uv.y;
        edgeCoord = 1.0 - uv.x;
    } else {
        lp = vec2(uOriginX, -depth);
        acrossUv = uv.x;
        edgeCoord = uv.y;
    }
    vec2 q = vec2((uv.x - lp.x) * aspect, uv.y - lp.y);
    float d = length(q);

    float k = mix(9.0, 1.4, uRise) / breathe;
    // Normalise against the value directly above the origin, so the bottom edge
    // reads as 1.0 whatever Spread does. Without this, widening the bloom also
    // dims it and the two dials stop being separable.
    float g = exp(-d * k) / max(exp(-depth * k), 1e-4);
    g = clamp(g, 0.0, 1.0);

    if (uStyle == 1) {
        float sx = acrossUv * uShaftCount;
        float dr = t * uShaftDrift;
        float s = vn1(sx + dr) * 0.6 + vn1(sx * 2.17 - dr * 0.8) * 0.4;
        // Shafts fade out right at the origin edge, where the bloom is blown
        // to white and a column would only read as a dirty edge.
        float mask = smoothstep(0.0, 0.35, edgeCoord);
        g *= mix(1.0, 0.45 + 1.25 * s, uShaftAmount * mask);
    }

    g = clamp(g * (1.0 + uLift * 0.25), 0.0, 1.0);

    vec3 col = mix(uBg, uBase, smoothstep(0.0, 0.68, g));
    // The accent band starts well before the base ramp finishes. Held at 0.70+
    // it only ever painted a thin arc at the very bottom, so Accent Color moved
    // ~2% of the frame and read as a dial that did nothing.
    col = mix(col, uAccent, smoothstep(0.58, 0.99, g));

    vec2 vc = uv - 0.5;
    vc.x *= aspect;
    col *= 1.0 - uVignette * smoothstep(0.35, 0.95, length(vc));

    float rnd = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    col += (rnd - 0.5) * (uGrain * 0.06 + 1.5 / 255.0);

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;
  root.libraryComponent?.destroy();
  const defaults = { variant:'shafts', direction:'bottom', background:'#000000', baseColor:'#6b2bf5', accentColor:'#efe6ff', rise:79, spread:72, speed:100, hover:114, count:17, amount:70, drift:79, grain:12, vignette:25 };
  const limits = { rise:[0,100], spread:[0,100], speed:[0,200], hover:[0,200], count:[1,60], amount:[0,100], drift:[0,200], grain:[0,100], vignette:[0,100] };
  let config = {...defaults}, disposed = false, lost = false, raf = 0, last = 0, clock = 0, active = false, strength = 0;
  let playing = true, inView = true;
  let x = .5, y = .5, tx = .5, ty = .5, touchId = null, keyboard = false;
  const canvas = root.querySelector('canvas') || root.appendChild(document.createElement('canvas'));
  const oldTab = root.getAttribute('tabindex'); root.tabIndex = 0;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = [];
  function listen(target, type, handler, opts) { target.addEventListener(type, handler, opts); listeners.push(() => target.removeEventListener(type, handler, opts)); }
  let gl, program, buffer, shaders = [], locations = {};
  function release() {
    if (!gl) return;
    if (buffer) gl.deleteBuffer(buffer);
    if (program) gl.deleteProgram(program);
    shaders.forEach(shader => gl.deleteShader(shader));
    buffer = program = null; shaders = []; locations = {};
  }
  function fallback(message) {
    root.dataset.renderer = 'unavailable';
    let text = root.querySelector('.bloom-fallback');
    if (!text) { text = document.createElement('span'); text.className = 'bloom-fallback'; text.setAttribute('role','status'); root.append(text); }
    text.textContent = message;
  }
  function setup() {
    gl = canvas.getContext('webgl', {alpha:false, antialias:false, depth:false});
    if (!gl) { fallback('当前环境不支持 WebGL，无法显示边缘光晕。'); return; }
    try {
      for (const [type, source] of [[gl.VERTEX_SHADER,vertexSource],[gl.FRAGMENT_SHADER,fragmentSource]]) {
        const shader = gl.createShader(type); shaders.push(shader); gl.shaderSource(shader,source); gl.compileShader(shader);
        if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      }
      program = gl.createProgram(); shaders.forEach(shader => gl.attachShader(program,shader)); gl.linkProgram(program);
      if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
      gl.useProgram(program); buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      const attribute = gl.getAttribLocation(program,'a_pos'); gl.enableVertexAttribArray(attribute); gl.vertexAttribPointer(attribute,2,gl.FLOAT,false,0,0);
      root.querySelector('.bloom-fallback')?.remove(); root.dataset.renderer = 'WebGL';
    } catch (error) { release(); fallback('WebGL 着色器未能初始化。'); console.error('Light Bloom:',error); }
  }
  const uniform = name => locations[name] ?? (locations[name] = gl.getUniformLocation(program,name));
  function color(value) { return [1,3,5].map(offset => parseInt(value.slice(offset,offset+2),16)/255); }
  function draw() {
    if (disposed || lost || !program) return;
    const rect = root.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1,2);
    const width = Math.max(1,Math.round(rect.width*dpr)), height = Math.max(1,Math.round(rect.height*dpr));
    if (canvas.width !== width || canvas.height !== height) { canvas.width=width; canvas.height=height; }
    gl.viewport(0,0,width,height); gl.useProgram(program);
    gl.uniform2f(uniform('uRes'),width,height);
    gl.uniform1i(uniform('uStyle'),config.variant==='shafts'?1:0);
    gl.uniform1i(uniform('uDirection'),{bottom:0,top:1,left:2,right:3}[config.direction]);
    const across = config.direction==='left' || config.direction==='right' ? 1-y : x;
    const values = { uTime:media.matches?0:clock, uRise:config.rise/100, uSpread:config.spread/100, uOriginX:.5+(across-.5)*Math.min(1,config.hover/100)*strength, uLift:config.hover/100*strength, uShaftCount:config.count, uShaftAmount:config.amount/100, uShaftDrift:config.drift/100, uGrain:config.grain/100, uVignette:config.vignette/100 };
    Object.entries(values).forEach(([name,value]) => gl.uniform1f(uniform(name),value));
    for (const [name,key] of [['uBg','background'],['uBase','baseColor'],['uAccent','accentColor']]) gl.uniform3fv(uniform(name),color(config[key]));
    gl.drawArrays(gl.TRIANGLES,0,3);
    root.dataset.motion = active ? (media.matches ? 'reduced' : 'active') : (canPlay() && config.speed>0 ? 'playing' : (raf ? 'settling' : 'idle'));
  }
  function canPlay() { return playing && inView && !document.hidden && !media.matches; }
  function tick(now) {
    raf=0; if (disposed || lost || !program) return;
    const dt=Math.min(.05,(now-last)/1000); last=now;
    const k=1-Math.exp(-dt*8), lift=1-Math.exp(-dt*5);
    x+=(tx-x)*k; y+=(ty-y)*k; strength+=((active?1:0)-strength)*lift;
    if (canPlay()) clock=(clock+dt*config.speed/50)%3600;
    const interacting=active || strength>.002;
    const moving=interacting || (canPlay() && config.speed>0);
    if (!interacting) { x=y=tx=ty=.5; strength=0; }
    if (moving) raf=requestAnimationFrame(tick);
    draw();
  }
  function wake() {
    if (disposed || lost || !program) return;
    if (document.hidden || !inView) { cancelAnimationFrame(raf); raf=0; draw(); return; }
    if (media.matches) { cancelAnimationFrame(raf); raf=0; x=tx; y=ty; strength=active?1:0; clock=0; draw(); return; }
    if (!raf) { last=performance.now(); raf=requestAnimationFrame(tick); }
  }
  function point(event) {
    const rect=root.getBoundingClientRect();
    tx=Math.min(1,Math.max(0,(event.clientX-rect.left)/Math.max(1,rect.width)));
    ty=Math.min(1,Math.max(0,(event.clientY-rect.top)/Math.max(1,rect.height)));
    active=true; keyboard=false; wake();
  }
  function leave() { active=false; keyboard=false; wake(); }
  function cancelTouch() {
    const id = touchId; touchId=null;
    if (id !== null && root.hasPointerCapture(id)) root.releasePointerCapture(id);
  }
  function clearInteraction() {
    cancelTouch(); cancelAnimationFrame(raf); raf=0; active=keyboard=false; strength=clock=0; x=y=tx=ty=.5; draw();
  }
  function reset() { playing=false; clearInteraction(); }
  function play() { if (disposed) return; playing=true; wake(); }
  function pause() { playing=false; clearInteraction(); }
  function update(patch={}) {
    if (disposed) return;
    for (const [key,value] of Object.entries(patch)) {
      if (limits[key] && Number.isFinite(value)) config[key]=Math.min(limits[key][1],Math.max(limits[key][0],value));
      else if (key==='variant' && ['bloom','shafts'].includes(value)) config.variant=value;
      else if (key==='direction' && ['bottom','top','left','right'].includes(value)) config.direction=value;
      else if (['background','baseColor','accentColor'].includes(key) && typeof value==='string' && /^#[0-9a-f]{6}$/i.test(value)) config[key]=value;
    }
    root.style.setProperty('--bloom-background',config.background); clearInteraction(); wake();
  }
  listen(root,'pointerenter',event => { if (event.pointerType==='mouse') point(event); });
  listen(root,'pointermove',event => { if (event.pointerType==='mouse' || touchId===event.pointerId) point(event); });
  listen(root,'pointerdown',event => { if (event.button!==0) return; if (event.pointerType==='touch' || event.pointerType==='pen') { touchId=event.pointerId; root.setPointerCapture(event.pointerId); } point(event); });
  listen(root,'pointerleave',() => { if (touchId===null) leave(); });
  listen(root,'pointerup',event => { if (touchId===event.pointerId) { cancelTouch(); leave(); } });
  const cancelInteraction = () => { clearInteraction(); wake(); };
  listen(root,'pointercancel',cancelInteraction); listen(root,'lostpointercapture',() => { if (touchId!==null) { touchId=null; leave(); } });
  listen(root,'keydown',event => { if (!['Enter',' '].includes(event.key)) return; event.preventDefault(); if (event.repeat) return; tx=ty=.5; if (!active) x=y=.5; keyboard=active=true; wake(); });
  listen(root,'keyup',event => { if (keyboard && ['Enter',' '].includes(event.key)) { event.preventDefault(); leave(); } });
  listen(root,'blur',cancelInteraction); listen(window,'blur',cancelInteraction); listen(window,'pagehide',reset);
  listen(document,'visibilitychange',cancelInteraction);
  listen(media,'change',cancelInteraction);
  listen(canvas,'webglcontextlost',event => { event.preventDefault(); lost=true; cancelAnimationFrame(raf); raf=0; fallback('WebGL 上下文已丢失，等待恢复。'); });
  listen(canvas,'webglcontextrestored',() => { if (disposed) return; lost=false; release(); setup(); cancelInteraction(); });
  const resize = new ResizeObserver(draw); resize.observe(root);
  const visibility = new IntersectionObserver(entries => { inView=entries[0].isIntersecting; if (!inView) clearInteraction(); wake(); }); visibility.observe(root);
  function destroy() {
    if (disposed) return; reset(); disposed=true; resize.disconnect(); visibility.disconnect(); listeners.splice(0).forEach(remove=>remove()); release();
    if (oldTab===null) root.removeAttribute('tabindex'); else root.setAttribute('tabindex',oldTab);
    root.dataset.motion='destroyed'; if (root.libraryComponent===api) delete root.libraryComponent;
  }
  const api={ update, reset, play, pause, destroy, getConfig:()=>({...config}) };
  setup(); update(options); root.libraryComponent=api; return api;
};
window.mountLightBloom = mountLightBloom;
})();
