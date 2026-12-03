/* Data Pixel Arc — adapted from user-supplied Originkit shader. */
window.mountDataPixelArc = function mountDataPixelArc(root, options = {}) {
  const vertexSource = `
attribute vec2 a_pos;
void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }
`;
  const fragmentSource = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2  uRes;
uniform float uTime, uDpr, uCell, uFill, uHover, uReach, uMotion;
uniform vec2  uPtr;   // CSS px, y from the top
uniform float uCenter, uDrop, uThick, uFall;
uniform vec3  uBg, uBase, uAccent, uHigh;

void main(){
  float cs = max(uCell, 2.0);
  vec2 ci = floor(gl_FragCoord.xy / cs);
  vec2 cc = (ci + 0.5) * cs;

  float x = cc.x / uDpr;
  float y = (uRes.y - cc.y) / uDpr;        // canvas y runs down
  float w = uRes.x / uDpr;
  float h = uRes.y / uDpr;

  float nx = (x / w) * 2.0 - 1.0;
  float curveY = h * uCenter + pow(abs(nx), 1.8) * (h * uDrop);
  float i = max(0.0, 1.0 - abs(y - curveY) / max(h * uThick, 1.0));

  // A PROBE, not a moved curve: cells near the cursor read out hotter, so the
  // mosaic behaves like a readout being interrogated. (Its sibling PredictiveArc
  // moves the curve instead — one gesture each, not the same one twice.)
  float probe = (1.0 - smoothstep(0.0, 1.0, distance(vec2(x, y), uPtr) / max(uReach, 1.0))) * uHover;
  i = clamp(i + probe * 0.45, 0.0, 1.2);

  vec3 col = uBg;
  if (i > 0.01) {
    // ADDED, not multiplied: the wave can lift a cell above the band envelope
    float wave1 = mix(sin(nx * 4.0), sin(nx * 4.0 - uTime * 1.5), uMotion) * 0.1;
    float wave2 = mix(cos(y * 0.01), cos(y * 0.01 + uTime), uMotion) * 0.1;
    i = clamp(i + wave1 + wave2, 0.0, 1.0);
    i *= max(0.0, 1.0 - pow(abs(nx), uFall));

    if (i > 0.02) {
      // fixed-size square with a gutter; intensity rides the OPACITY
      float side = cs * uFill;
      vec2 d = abs(gl_FragCoord.xy - cc);
      float cov = 1.0 - smoothstep(side * 0.5 - 1.0, side * 0.5 + 1.0, max(d.x, d.y));

      float core = i * i * i;
      float mid = pow(i, 1.5);
      vec3 ink = uBase * i * 0.35 + uAccent * mid * 0.95 + uHigh * core * 0.35;
      col = mix(uBg, clamp(ink, 0.0, 1.0), cov * i);
    }
  }
  gl_FragColor = vec4(col, 1.0);
}
`;
  root.libraryComponent?.destroy();
  const defaults = { background:'#030308', baseColor:'#22ff00', accentColor:'#00ff7d', highlight:'#eafff0', density:89, dotSize:69, speed:100, hover:46, center:100, drop:0, thickness:60, falloff:600 };
  const limits = { density:[24,260], dotSize:[20,100], speed:[0,100], hover:[0,200], center:[0,100], drop:[0,300], thickness:[2,120], falloff:[50,600] };
  let config = {...defaults}, disposed = false, lost = false, raf = 0, last = 0, clock = 0, active = false, strength = 0;
  let x = -1, y = -1, tx = -1, ty = -1, touchId = null, keyboard = false;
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
    let text = root.querySelector('.pixel-fallback');
    if (!text) { text = document.createElement('span'); text.className = 'pixel-fallback'; text.setAttribute('role','status'); root.append(text); }
    text.textContent = message;
  }
  function setup() {
    gl = canvas.getContext('webgl', {alpha:false, antialias:false, depth:false});
    if (!gl) { fallback('当前环境不支持 WebGL，无法显示像素光带。'); return; }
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
      root.querySelector('.pixel-fallback')?.remove(); root.dataset.renderer = 'WebGL';
    } catch (error) { release(); fallback('WebGL 着色器未能初始化。'); console.error('Data Pixel Arc:',error); }
  }
  const uniform = name => locations[name] ?? (locations[name] = gl.getUniformLocation(program,name));
  function color(value) { return [1,3,5].map(offset => parseInt(value.slice(offset,offset+2),16)/255); }
  function draw() {
    if (disposed || lost || !program) return;
    const rect = root.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1,2);
    const width = Math.max(1,Math.round(rect.width*dpr)), height = Math.max(1,Math.round(rect.height*dpr));
    if (canvas.width !== width || canvas.height !== height) { canvas.width=width; canvas.height=height; }
    gl.viewport(0,0,width,height); gl.useProgram(program);
    gl.uniform2f(uniform('uRes'),width,height); gl.uniform2f(uniform('uPtr'),x*width/dpr,y*height/dpr);
    const values = { uTime:clock, uMotion:media.matches?0:strength, uDpr:dpr, uCell:Math.max(2,Math.min(width,height)/config.density), uFill:config.dotSize/100, uHover:config.hover/100*strength, uReach:Math.min(width,height)/dpr*.28, uCenter:config.center/100, uDrop:config.drop/100, uThick:config.thickness/100, uFall:config.falloff/100 };
    Object.entries(values).forEach(([name,value]) => gl.uniform1f(uniform(name),value));
    for (const [name,key] of [['uBg','background'],['uBase','baseColor'],['uAccent','accentColor'],['uHigh','highlight']]) gl.uniform3fv(uniform(name),color(config[key]));
    gl.drawArrays(gl.TRIANGLES,0,3);
    root.dataset.motion = active ? (media.matches ? 'reduced' : 'active') : (raf ? 'settling' : 'idle');
  }
  function tick(now) {
    raf=0; if (disposed || lost || !program) return;
    const dt=Math.min(.05,(now-last)/1000); last=now;
    const k=1-Math.exp(-dt*9);
    x+=(tx-x)*k; y+=(ty-y)*k; strength+=((active?1:0)-strength)*k;
    if (active) clock=(clock+dt*1.2*config.speed/50)%6283;
    const moving=active || strength>.001;
    if (!moving) { x=y=tx=ty=-1; strength=clock=0; }
    if (moving) raf=requestAnimationFrame(tick);
    draw();
  }
  function wake() {
    if (disposed || lost || !program) return;
    if (media.matches) { cancelAnimationFrame(raf); raf=0; x=tx; y=ty; strength=active?1:0; clock=0; draw(); return; }
    if (!raf) { last=performance.now(); raf=requestAnimationFrame(tick); }
  }
  function point(event) {
    const rect=root.getBoundingClientRect();
    tx=Math.min(1,Math.max(0,(event.clientX-rect.left)/Math.max(1,rect.width)));
    ty=Math.min(1,Math.max(0,(event.clientY-rect.top)/Math.max(1,rect.height)));
    if (!active) { x=tx; y=ty; } active=true; keyboard=false; wake();
  }
  function leave() { active=false; keyboard=false; wake(); }
  function cancelTouch() {
    const id = touchId; touchId=null;
    if (id !== null && root.hasPointerCapture(id)) root.releasePointerCapture(id);
  }
  function reset() {
    cancelTouch(); cancelAnimationFrame(raf); raf=0; active=keyboard=false; strength=clock=0; x=y=tx=ty=-1; draw();
  }
  function update(patch={}) {
    if (disposed) return;
    for (const [key,value] of Object.entries(patch)) {
      if (limits[key] && Number.isFinite(value)) config[key]=Math.min(limits[key][1],Math.max(limits[key][0],value));
      else if (key in defaults && typeof value==='string' && /^#[0-9a-f]{6}$/i.test(value)) config[key]=value;
    }
    root.style.setProperty('--pixel-background',config.background); reset();
  }
  listen(root,'pointerenter',event => { if (event.pointerType!=='touch') point(event); });
  listen(root,'pointermove',event => { if (event.pointerType!=='touch' || touchId===event.pointerId) point(event); });
  listen(root,'pointerdown',event => { if (event.button!==0) return; if (event.pointerType==='touch' || event.pointerType==='pen') { touchId=event.pointerId; root.setPointerCapture(event.pointerId); } point(event); });
  listen(root,'pointerleave',() => { if (touchId===null) leave(); });
  listen(root,'pointerup',event => { if (touchId===event.pointerId) { cancelTouch(); leave(); } });
  listen(root,'pointercancel',reset); listen(root,'lostpointercapture',() => { if (touchId!==null) { touchId=null; leave(); } });
  listen(root,'keydown',event => { if (!['Enter',' '].includes(event.key)) return; event.preventDefault(); if (event.repeat) return; tx=ty=.5; if (!active) x=y=.5; keyboard=active=true; wake(); });
  listen(root,'keyup',event => { if (keyboard && ['Enter',' '].includes(event.key)) { event.preventDefault(); leave(); } });
  listen(root,'blur',reset); listen(window,'blur',reset); listen(window,'pagehide',reset);
  listen(document,'visibilitychange',() => { if (document.hidden) reset(); });
  listen(media,'change',reset);
  listen(canvas,'webglcontextlost',event => { event.preventDefault(); lost=true; cancelAnimationFrame(raf); raf=0; fallback('WebGL 上下文已丢失，等待恢复。'); });
  listen(canvas,'webglcontextrestored',() => { if (disposed) return; lost=false; release(); setup(); reset(); });
  const resize = new ResizeObserver(draw); resize.observe(root);
  function destroy() {
    if (disposed) return; reset(); disposed=true; resize.disconnect(); listeners.splice(0).forEach(remove=>remove()); release();
    if (oldTab===null) root.removeAttribute('tabindex'); else root.setAttribute('tabindex',oldTab);
    root.dataset.motion='destroyed'; if (root.libraryComponent===api) delete root.libraryComponent;
  }
  const api={ update, reset, destroy, getConfig:()=>({...config}) };
  setup(); update(options); root.libraryComponent=api; return api;
};
