/* Glyph Corona — light streams out from behind a mark and is printed as a monospace glyph grid.
   Two full-screen passes in plain WebGL 1 with no dependencies. */
window.mountGlyphCorona = function mountGlyphCorona(root, options = {}) {
  const TUNE = { RING:.45, SPREAD:.9, SPIN:.05, EVOLVE:.141, THIN_F:9, HAIR_F:48, BODY:1.48, HAIR:3, SHARP:4.5, LONG:.56, GLOW:1.55, GLOW_R:.07, EXPOSURE:2.17, GAMMA:1.1, DOTS:1.8, SETTLE:.5, OPEN:1.6, IDLE:.015, HAZE:.06, DRIFT:1.2, MOTE_GAIN:1.5, FILL:.035, RIM:.8, RIM_W:.9, VIGNETTE:.5, GRAIN:.022, MARGIN:.035 };
  const GLYPHS = [...new Set([' ', ...'0123456789', '·', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ@.+#*<>[]=_-/|\\:'])];
  const SETTLED = TUNE.SETTLE + TUNE.OPEN + 1, STEPS = 14, NPTS = 16, NRIP = 8, TRAIL = 1.1, RIPPLE = 2.2;
  const PAD = .25, TEX = 1024, RANGE = .5; // the mark fills the middle half of its textures; distances are stored in mark heights
  const defaults = { mark:'image', image:'', knockout:true, markSize:.2, cell:12, brightness:1, reach:.75, shadow:1.48, motes:.016, seed:916, speed:1, animate:true, interactive:true, phrase:'31LIBRARY  LIGHT FIELD  ', background:'#000000', ink:'#ffffff' };
  const limits = { markSize:[.1,.4], cell:[8,24], brightness:[.4,1.6], reach:[.3,1.5], shadow:[0,2.5], motes:[0,.06], seed:[0,999], speed:[.2,3] };
  const marks = ['image', 'circle', 'ring', 'diamond', 'none'];
  const defines = Object.entries(TUNE).map(([key, value]) => '#define ' + key + ' ' + Number(value).toFixed(4)).join('\n') + '\n#define DIGIT0 ' + GLYPHS.indexOf('0').toFixed(1) + '\n#define DOT ' + GLYPHS.indexOf('·').toFixed(1) + '\n#define OPEN_END ' + SETTLED.toFixed(4) + '\n#define RANGE ' + RANGE.toFixed(4) + '\n';
  const head = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
` + defines + `
uniform float uSeed, uMarkSize, uHasMark;
uniform vec2 uRes;
float hash(vec2 p){ return fract(sin(dot(p + uSeed * .1237, vec2(127.1, 311.7))) * 43758.5453); }
float vn(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}
vec2 Pof(vec2 frag){ return (frag / uRes - .5) * vec2(uRes.x / uRes.y, 1.); }
vec2 markUV(vec2 p){ return p / uMarkSize + .5; }
float inBox(vec2 m){ return step(0., m.x) * step(m.x, 1.) * step(0., m.y) * step(m.y, 1.); }
`;
  // Pass 1: rays from behind the mark, shadowed where the path back to the source crosses it. Stored tone-mapped in two 8-bit channels.
  const lightSource = head + `
uniform sampler2D tSoft;
uniform float uT, uDir, uReach, uShadow;
float soft(vec2 p){ vec2 m = markUV(p); return texture2D(tSoft, m).r * inBox(m) * uHasMark; }
void main(){
  vec2 p = Pof(gl_FragCoord.xy);
  float r = length(p) + 1e-4;
  vec2 dir0 = p / r;
  float da = atan(dir0.y, dir0.x) - uDir;
  da = atan(sin(da), cos(da));
  float cone = mix(RING, 1., exp(-da * da / (SPREAD * SPREAD)));
  float sa = uT * SPIN;
  vec2 dir = mat2(cos(sa), -sin(sa), sin(sa), cos(sa)) * dir0;
  float tt = uT * EVOLVE;
  float body = smoothstep(.25, 1., vn(dir * 2.2 + vec2(3.1, 7.7) + tt));
  float thin = pow(vn(dir * THIN_F + vec2(11., 2.) - tt * vec2(.7, 1.)), SHARP);
  float hair = pow(vn(dir * HAIR_F + vec2(5., 19.) + tt * vec2(.4, -.8)), SHARP * 2.);
  float len = .3 + LONG * pow(vn(dir * 2.5 + vec2(1.) + tt * .3), 1.6);
  float rays = (body * BODY + thin + hair * HAIR) * exp(-r / (uReach * len)) * cone;
  float acc = 0.;
  for (int i = 0; i < 20; i++) acc += soft(p * (1. - (float(i) + .5) / 20.));
  float T = clamp(1. - acc / 20. * uShadow, 0., 1.);
  float v = rays * T + GLOW * exp(-r / GLOW_R);
  float t = pow(1. - exp(-max(v, 0.) * EXPOSURE), GAMMA);
  float hi = floor(t * 255.) / 255.;
  gl_FragColor = vec4(hi, fract(t * 255.), 0., 1.);
}`;
  // Pass 2: the glyph grid, the opening flip, drifting motes, pointer trail and ripples, and the mark's rim.
  const gridSource = head + `
#define NPTS ${NPTS}
#define NRIP ${NRIP}
uniform sampler2D tLight, tDist, tAtlas, tPhrase;
uniform float uMarkPx, uMarginPx;
uniform vec2 uCellPx, uGrid, uGridOffset;
uniform float uT, uFx, uTs, uStep, uBright, uAtlasN, uPhraseLen, uStirR, uRipSpeed, uMotes;
uniform vec3 uPts[NPTS], uRip[NRIP], uBg, uInk;
vec2 inCell;
float distPx(vec2 frag){
  vec2 mu = markUV(Pof(frag));
  if (uHasMark < .5 || inBox(mu) < .5) return 1e4;
  vec4 e = texture2D(tDist, mu);
  return ((e.r + e.g / 255.) * 2. - 1.) * RANGE * uMarkPx;
}
// 1 inside the mark's outer silhouette, enclosed knockout holes included
float solidAt(vec2 frag){
  vec2 mu = markUV(Pof(frag));
  return uHasMark * inBox(mu) * step(.5, texture2D(tDist, mu).b);
}
float glyph(float idx){ return idx < .5 ? 0. : texture2D(tAtlas, vec2((idx + inCell.x) / uAtlasN, inCell.y)).r; }
float lightAt(vec2 frag){ vec4 e = texture2D(tLight, frag / uRes); return e.r + e.g / 255.; }
float randGlyph(vec2 c, float k){ return 1. + floor(hash(c * 1.31 + k) * (uAtlasN - 1.)); }
float phraseAt(vec2 c){
  float off = floor(hash(vec2(c.y, 3.)) * uPhraseLen);
  float i = mod(c.x + off, uPhraseLen);
  return floor(texture2D(tPhrase, vec2((i + .5) / 32., .5)).r * 255. + .5);
}
void main(){
  vec2 frag = gl_FragCoord.xy;
  vec2 gfrag = frag - uGridOffset;
  vec2 cid = floor(gfrag / uCellPx);
  vec2 cc = (cid + .5) * uCellPx + uGridOffset;
  inCell = fract(gfrag / uCellPx);
  float stir = 0.;
  for (int i = 0; i < NPTS; i++) {
    vec3 q = uPts[i];
    if (q.z <= 0.) continue;
    stir = max(stir, q.z * (1. - smoothstep(uStirR * .25, uStirR, length(cc - q.xy))));
  }
  float ripple = 0.;
  for (int i = 0; i < NRIP; i++) {
    vec3 q = uRip[i];
    float age = uFx - q.z;
    if (q.z < 0. || age < 0. || age > 2.2) continue;
    float w = (length(cc - q.xy) - age * uRipSpeed) / (uCellPx.y * 2.5);
    ripple = max(ripple, exp(-w * w) * (1. - age / 2.2));
  }
  float lp = lightAt(frag), lc = lightAt(cc);
  float settle = SETTLE + length(cc - uRes * .5) / (length(uRes) * .5) * OPEN + hash(cid) * .35;
  float start = settle - .5;
  float win = floor(uT * .5);
  if (hash(cid + win * 1.7) < IDLE) {
    float s0 = win * 2. + hash(cid + win) * 1.5;
    if (uT > s0) { start = s0; settle = s0 + .35; }
  }
  bool flipping = uT > start && uT < settle;
  float idx = DOT, b = DOTS * lc;
  if (flipping) { idx = randGlyph(cid, uStep); b = max(b, .35); }
  if (uT < start && start < OPEN_END) b = 0.;
  float haze = lp * lp * HAZE;
  vec2 c2 = cid - floor(vec2(uTs * DRIFT, uTs * DRIFT * .41));
  if (!flipping && hash(c2 * .917) < uMotes && lc > .12) {
    idx = hash(c2 + 9.) < .5 ? phraseAt(c2) : DIGIT0 + floor(hash(c2 + 4.) * 10.);
    b = MOTE_GAIN * lc * smoothstep(.12, .5, lc) * (.55 + .45 * step(.5, hash(c2 + floor(uTs * 3.))));
  }
  if (stir > .05 && hash(cid + uStep * .29) < stir) { idx = randGlyph(cid, uStep + 7.); b = max(b, .18 * stir + b); }
  if (ripple > .2) { idx = randGlyph(cid, uStep + 3.); b = max(b, ripple * .8); }
  float ink = glyph(idx) * b;
  ink *= step(uMarginPx, distPx(cc)) * (1. - solidAt(cc));
  ink *= step(0., cid.x) * step(0., cid.y) * step(cid.x, uGrid.x - 1.) * step(cid.y, uGrid.y - 1.);
  float d = distPx(frag);
  float m = clamp(.5 - d, 0., 1.);
  float rim = exp(-pow(d / RIM_W, 2.)) * RIM * (.45 + 1.2 * lp) * uHasMark;
  float col = mix(haze + ink, FILL * .3, m * uHasMark) + rim;
  vec2 q = Pof(frag);
  col *= clamp(1. - VIGNETTE * dot(q, q), 0., 1.) * uBright;
  col += (hash(frag + fract(uFx * 7.) * 91.) - .5) * GRAIN;
  gl_FragColor = vec4(mix(uBg, uInk, clamp(col, 0., 1.)), 1.);
}`;
  const vertexSource = 'attribute vec2 a_pos;\nvoid main(){ gl_Position = vec4(a_pos, 0., 1.); }';

  root.libraryComponent?.destroy();
  const canvas = root.querySelector('canvas') || root.appendChild(document.createElement('canvas'));
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const oldTab = root.getAttribute('tabindex'); root.tabIndex = 0;
  const listeners = [];
  const listen = (target, type, handler, opts) => { target.addEventListener(type, handler, opts); listeners.push(() => target.removeEventListener(type, handler, opts)); };
  let config = { ...defaults }, disposed = false, lost = false, raf = 0, last = 0, visible = true;
  let lt = SETTLED, ft = 0, opening = false, layoutKey = '', maskKey = '', maskJob = 0, hasMark = 0;
  const pts = [], rips = [];
  const layout = { dpr:1, width:1, height:1, lightW:1, lightH:1, cellW:1, cellH:1 };
  let gl, light, grid, quad, fbo, textures = {}, shaders = [];

  // ---------- mark textures: a soft occluder for the shadow pass and a signed distance field for the rim and margin ----------
  function drawMark(context, image) {
    const inner = TEX * (1 - 2 * PAD), o = TEX * PAD, c = TEX / 2;
    context.fillStyle = '#000';
    if (config.mark === 'circle') { context.beginPath(); context.arc(c, c, inner / 2, 0, Math.PI * 2); context.fill(); }
    else if (config.mark === 'ring') { context.beginPath(); context.arc(c, c, inner / 2, 0, Math.PI * 2); context.arc(c, c, inner * .3, 0, Math.PI * 2, true); context.fill(); }
    else if (config.mark === 'diamond') { context.beginPath(); context.moveTo(c, o); context.lineTo(o + inner, c); context.lineTo(c, o + inner); context.lineTo(o, c); context.closePath(); context.fill(); }
    else if (image) {
      const w = image.naturalWidth || image.width || 1, h = image.naturalHeight || image.height || 1, s = inner / Math.max(w, h);
      context.imageSmoothingEnabled = true; context.imageSmoothingQuality = 'high';
      context.drawImage(image, c - w * s / 2, c - h * s / 2, w * s, h * s);
    }
  }
  function loadImage(src) {
    return new Promise(resolve => {
      if (!src) { resolve(null); return; }
      const image = new Image(); image.decoding = 'async';
      image.onload = () => resolve(image); image.onerror = () => resolve(null); image.src = src;
    });
  }
  function maskFrom(image) {
    const board = document.createElement('canvas'); board.width = board.height = TEX;
    const context = board.getContext('2d', { willReadFrequently:true });
    drawMark(context, image);
    const data = context.getImageData(0, 0, TEX, TEX).data, mask = new Uint8Array(TEX * TEX);
    const knock = config.mark === 'image' && config.knockout;
    let count = 0;
    for (let i = 0; i < mask.length; i++) {
      const a = data[i * 4 + 3] / 255, lum = (.2126 * data[i * 4] + .7152 * data[i * 4 + 1] + .0722 * data[i * 4 + 2]) / 255;
      const value = knock ? a * (lum < .5 ? 1 : 0) : a;
      if (value >= .5) { mask[i] = 1; count++; }
    }
    return count ? mask : null;
  }
  function edt1d(f, n, d, v, z) {
    let k = 0; v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
    for (let q = 1; q < n; q++) {
      let s;
      do { const p = v[k]; s = ((f[q] + q * q) - (f[p] + p * p)) / (2 * q - 2 * p); } while (s <= z[k] && --k >= 0);
      k++; v[k] = q; z[k] = s; z[k + 1] = Infinity;
    }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const p = v[k]; d[q] = (q - p) * (q - p) + f[p]; }
  }
  function edt(seed) { // squared distance (texels) to the nearest texel where seed is 1
    const n = TEX, grid = new Float64Array(n * n), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
    for (let i = 0; i < grid.length; i++) grid[i] = seed[i] ? 0 : 1e20;
    for (let x = 0; x < n; x++) { for (let y = 0; y < n; y++) f[y] = grid[y * n + x]; edt1d(f, n, d, v, z); for (let y = 0; y < n; y++) grid[y * n + x] = d[y]; }
    for (let y = 0; y < n; y++) { for (let x = 0; x < n; x++) f[x] = grid[y * n + x]; edt1d(f, n, d, v, z); for (let x = 0; x < n; x++) grid[y * n + x] = d[x]; }
    return grid;
  }
  function blur(values, radius) {
    const n = TEX, temp = new Float32Array(values.length);
    const pass = (source, target, horizontal) => {
      for (let line = 0; line < n; line++) {
        const at = i => { const c = Math.min(n - 1, Math.max(0, i)); return source[horizontal ? line * n + c : c * n + line]; };
        let sum = 0; for (let i = -radius; i <= radius; i++) sum += at(i);
        for (let i = 0; i < n; i++) { target[horizontal ? line * n + i : i * n + line] = sum / (2 * radius + 1); sum += at(i + radius + 1) - at(i - radius); }
      }
    };
    for (let i = 0; i < 3; i++) { pass(values, temp, true); pass(temp, values, false); }
  }
  function enclosed(mask) { // fill holes that do not reach the texture border, so cut-out details keep only their rim
    const n = TEX, outside = new Uint8Array(n * n), queue = new Int32Array(n * n);
    let head = 0, tail = 0;
    const push = i => { if (!mask[i] && !outside[i]) { outside[i] = 1; queue[tail++] = i; } };
    for (let i = 0; i < n; i++) { push(i); push((n - 1) * n + i); push(i * n); push(i * n + n - 1); }
    while (head < tail) {
      const i = queue[head++], x = i % n;
      if (x > 0) push(i - 1); if (x < n - 1) push(i + 1); if (i >= n) push(i - n); if (i < n * (n - 1)) push(i + n);
    }
    return outside;
  }
  function markTextures(mask) {
    const n = TEX, inner = n * (1 - 2 * PAD), outer = enclosed(mask);
    const soft = new Float32Array(n * n); for (let i = 0; i < soft.length; i++) soft[i] = mask[i];
    blur(soft, Math.max(1, Math.round(11 * inner / 369)));
    const outside = edt(mask), inverse = new Uint8Array(n * n); for (let i = 0; i < inverse.length; i++) inverse[i] = mask[i] ? 0 : 1;
    const inside = edt(inverse), softBytes = new Uint8Array(n * n * 4), distBytes = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x, o = ((n - 1 - y) * n + x) * 4; // rows go in bottom-first, as WebGL expects
      const s = Math.min(255, Math.round(soft[i] * 400));
      softBytes[o] = softBytes[o + 1] = softBytes[o + 2] = s; softBytes[o + 3] = 255;
      const signed = (mask[i] ? -(Math.sqrt(inside[i]) - .5) : Math.sqrt(outside[i]) - .5) / inner;
      const t = Math.min(1, Math.max(0, signed / RANGE * .5 + .5)), hi = Math.floor(t * 255);
      distBytes[o] = hi; distBytes[o + 1] = Math.round((t * 255 - hi) * 255); distBytes[o + 2] = outer[i] ? 0 : 255; distBytes[o + 3] = 255;
    }
    return { softBytes, distBytes };
  }
  async function rebuildMark() {
    if (!gl || lost) return;
    const key = config.mark + '|' + (config.mark === 'image' ? config.image + '|' + config.knockout : '');
    if (key === maskKey) return;
    maskKey = key; const job = ++maskJob;
    const image = config.mark === 'image' ? await loadImage(config.image) : null;
    if (job !== maskJob || disposed || !gl) return;
    const mask = config.mark === 'none' ? null : maskFrom(image);
    hasMark = mask ? 1 : 0;
    if (mask) {
      const { softBytes, distBytes } = markTextures(mask);
      upload(textures.soft, softBytes, TEX, TEX, true); upload(textures.dist, distBytes, TEX, TEX, false);
    }
    root.dataset.mark = mask ? config.mark : 'none';
    layoutKey = ''; render();
  }

  // ---------- WebGL setup ----------
  function compile(fragment) {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type); shaders.push(shader); gl.shaderSource(shader, source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, 'a_pos'); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    const cache = {};
    return { program, at:name => cache[name] ?? (cache[name] = gl.getUniformLocation(program, name)) };
  }
  function texture(filter = gl.LINEAR) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter === gl.NEAREST ? gl.NEAREST : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    return t;
  }
  function upload(t, bytes, width, height, mipmap) {
    gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    if (mipmap) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
  }
  function atlas() {
    const board = document.createElement('canvas'); board.width = 48 * GLYPHS.length; board.height = 80;
    const context = board.getContext('2d'); context.fillStyle = '#000'; context.fillRect(0, 0, board.width, 80);
    context.fillStyle = '#fff'; context.font = '600 60px ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace';
    context.textAlign = 'center'; context.textBaseline = 'middle';
    GLYPHS.forEach((glyph, i) => context.fillText(glyph, i * 48 + 24, 42));
    gl.bindTexture(gl.TEXTURE_2D, textures.atlas); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, board);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  }
  function phrase() {
    const bytes = new Uint8Array(32 * 4), list = [...config.phrase];
    list.forEach((char, i) => { bytes[i * 4] = Math.max(0, GLYPHS.indexOf(char)); bytes[i * 4 + 3] = 255; });
    upload(textures.phrase, bytes, 32, 1, false);
  }
  function release() {
    if (!gl) return;
    Object.values(textures).forEach(t => gl.deleteTexture(t));
    if (fbo) gl.deleteFramebuffer(fbo);
    if (quad) gl.deleteBuffer(quad);
    [light, grid].forEach(pass => pass && gl.deleteProgram(pass.program));
    shaders.forEach(shader => gl.deleteShader(shader));
    textures = {}; shaders = []; light = grid = quad = fbo = null; maskKey = ''; layoutKey = ''; layout.ready = false;
  }
  function fallback(message) {
    root.dataset.renderer = 'unavailable';
    let text = root.querySelector('.corona-fallback');
    if (!text) { text = document.createElement('span'); text.className = 'corona-fallback'; text.setAttribute('role', 'status'); root.append(text); }
    text.textContent = message;
  }
  function setup() {
    gl = canvas.getContext('webgl', { alpha:false, antialias:false, depth:false, preserveDrawingBuffer:false });
    if (!gl) { fallback('当前环境不支持 WebGL，无法显示字符光冕。'); return; }
    try {
      light = compile(lightSource); grid = compile(gridSource);
      quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      textures = { soft:texture(), dist:texture(), atlas:texture(), phrase:texture(gl.NEAREST), light:texture() };
      fbo = gl.createFramebuffer();
      atlas(); phrase();
      root.querySelector('.corona-fallback')?.remove(); root.dataset.renderer = 'WebGL';
      document.fonts?.ready.then(() => { if (gl && !lost && !disposed) { atlas(); render(); } });
    } catch (error) { release(); gl = null; fallback('WebGL 着色器未能初始化。'); console.error('Glyph Corona:', error); }
  }

  // ---------- layout: cell grid snapped around the mark, as in the reference ----------
  function measure() {
    const rect = root.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    const L = Math.max(1, Math.round(rect.width * dpr)), N = Math.max(1, Math.round(rect.height * dpr));
    const key = L + 'x' + N + ':' + config.markSize + ':' + config.cell + ':' + hasMark;
    if (key === layoutKey) return;
    layoutKey = key;
    if (canvas.width !== L || canvas.height !== N) { canvas.width = L; canvas.height = N; }
    const T = Math.min(rect.width, rect.height) < 600 ? 3 : 2;
    const lw = Math.ceil(L / T), lh = Math.ceil(N / T);
    if (lw !== layout.lightW || lh !== layout.lightH || !layout.ready) {
      gl.bindTexture(gl.TEXTURE_2D, textures.light);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, lw, lh, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, textures.light, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); layout.ready = true;
    }
    const C = Math.max(6, Math.round(config.cell * dpr)), cw = Math.max(4, Math.round(C * .6));
    const W = Math.min(config.markSize, L / N * .42) * N;
    const U = Math.max(1, Math.round(W / C)) * C;
    const ee = Math.max(.5, Math.round((TUNE.MARGIN * U / C + .25 + U / 2 / C) * 2) / 2 - U / 2 / C);
    const odd = Math.round((U / 2 / C + ee) * 2) % 2 === 1;
    let Q = Math.floor(N / C); if ((Q % 2 === 0) !== odd) Q -= 1;
    Object.assign(layout, { dpr, width:L, height:N, lightW:lw, lightH:lh, cellW:cw, cellH:C, markPx:U, marginPx:(ee - .25) * C, markSize:U / N / (1 - 2 * PAD), grid:[Math.floor(L / cw), Q], offset:[L % cw / 2, (N - Q * C) / 2] });
  }
  const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  function render() {
    if (disposed || lost || !gl || !light) return;
    measure();
    const now = ft, dir = .3 * lt + .22 * (.7 * Math.sin(lt * .043 + config.seed) + .3 * Math.sin(lt * .11 + config.seed * 2.3));
    gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    // pass 1
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, layout.lightW, layout.lightH);
    gl.useProgram(light.program);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, textures.soft); gl.uniform1i(light.at('tSoft'), 0);
    gl.uniform2f(light.at('uRes'), layout.lightW, layout.lightH);
    for (const [name, value] of [['uSeed', config.seed], ['uMarkSize', layout.markSize], ['uHasMark', hasMark], ['uT', lt], ['uDir', dir], ['uReach', config.reach], ['uShadow', config.shadow]]) gl.uniform1f(light.at(name), value);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // pass 2
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, layout.width, layout.height);
    gl.useProgram(grid.program);
    [['tLight', 'light'], ['tDist', 'dist'], ['tAtlas', 'atlas'], ['tPhrase', 'phrase']].forEach(([name, key], unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, textures[key]); gl.uniform1i(grid.at(name), unit);
    });
    gl.uniform2f(grid.at('uRes'), layout.width, layout.height);
    gl.uniform2f(grid.at('uCellPx'), layout.cellW, layout.cellH);
    gl.uniform2f(grid.at('uGrid'), ...layout.grid); gl.uniform2f(grid.at('uGridOffset'), ...layout.offset);
    const reduced = media.matches;
    for (const [name, value] of [['uSeed', config.seed], ['uMarkSize', layout.markSize], ['uHasMark', hasMark], ['uMarkPx', layout.markPx], ['uMarginPx', layout.marginPx],
      ['uT', lt], ['uFx', now], ['uTs', Math.floor(lt * STEPS) / STEPS], ['uStep', Math.floor(now * STEPS)], ['uBright', config.brightness], ['uAtlasN', GLYPHS.length],
      ['uPhraseLen', Math.max(1, [...config.phrase].length)], ['uStirR', 120 * layout.dpr], ['uRipSpeed', 900 * layout.dpr], ['uMotes', config.motes]]) gl.uniform1f(grid.at(name), value);
    const points = new Float32Array(NPTS * 3);
    for (let i = 0; i < NPTS; i++) {
      const p = pts[pts.length - 1 - i]; if (!p) break;
      const u = Math.max(0, 1 - (now - p.t) / TRAIL);
      points.set([p.x, p.y, u * u * (3 - 2 * u)], i * 3);
    }
    gl.uniform3fv(grid.at('uPts'), points);
    const ripples = new Float32Array(NRIP * 3);
    for (let i = 0; i < NRIP; i++) { const r = rips[i]; ripples.set(r && !reduced ? [r.x, r.y, r.t] : [0, 0, -1], i * 3); }
    gl.uniform3fv(grid.at('uRip'), ripples);
    gl.uniform3fv(grid.at('uBg'), rgb(config.background)); gl.uniform3fv(grid.at('uInk'), rgb(config.ink));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    root.dataset.frame = String(Number(root.dataset.frame || 0) + 1);
  }

  // ---------- clocks: light time only moves while flowing or opening; effect time only while something is alive ----------
  const flowing = () => config.animate && !media.matches;
  const alive = () => pts.some(p => ft - p.t < TRAIL) || (!media.matches && rips.some(r => ft - r.t < RIPPLE));
  function tick(now) {
    raf = 0; if (disposed || lost || !gl) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (flowing() || opening) lt += dt * config.speed;
    if (opening && lt >= SETTLED) opening = false;
    ft += dt;
    if (lt > 43200) lt = SETTLED;
    render();
    const busy = flowing() || opening || alive();
    if (busy && visible && !document.hidden) raf = requestAnimationFrame(tick);
    else if (!busy) { pts.length = 0; rips.length = 0; }
    state();
  }
  function onScreen() { // IntersectionObserver can miss the change back after a hidden page returns, so recheck the box itself
    const r = root.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
  }
  function wake() {
    if (!visible && onScreen()) visible = true;
    if (disposed || lost || !gl || raf || !visible || document.hidden) { state(); return; }
    if (!(flowing() || opening || alive())) { render(); state(); return; }
    last = performance.now(); raf = requestAnimationFrame(tick); state();
  }
  function state() { root.dataset.motion = raf ? (opening ? 'opening' : flowing() ? 'flowing' : 'active') : 'idle'; }

  // ---------- real input ----------
  function at(event) {
    const rect = canvas.getBoundingClientRect(), sx = canvas.width / Math.max(1, rect.width), sy = canvas.height / Math.max(1, rect.height);
    return { x:(event.clientX - rect.left) * sx, y:(rect.bottom - event.clientY) * sy };
  }
  function trail(event) {
    if (!config.interactive) return;
    const p = at(event), tail = pts[pts.length - 1];
    if (tail && Math.hypot(tail.x - p.x, tail.y - p.y) < 8 * layout.dpr) tail.t = ft;
    else { pts.push({ ...p, t:ft }); if (pts.length > NPTS) pts.shift(); }
    wake();
  }
  function ripple(p) {
    if (!config.interactive || media.matches) return;
    rips.push({ ...p, t:ft }); if (rips.length > NRIP) rips.shift(); wake();
  }
  let touchId = null;
  listen(root, 'pointermove', event => { if (event.pointerType !== 'touch' || event.pointerId === touchId) trail(event); });
  listen(root, 'pointerdown', event => {
    if (event.button !== 0) return;
    if (event.pointerType === 'touch') touchId = event.pointerId;
    trail(event); ripple(at(event));
  });
  const lift = event => { if (event.pointerId === touchId) touchId = null; };
  listen(root, 'pointerup', lift); listen(root, 'pointercancel', lift);
  listen(root, 'keydown', event => {
    if (!['Enter', ' '].includes(event.key) || event.target !== root) return;
    event.preventDefault(); if (!event.repeat) ripple({ x:canvas.width / 2, y:canvas.height / 2 });
  });
  function quiet() { touchId = null; pts.length = 0; rips.length = 0; cancelAnimationFrame(raf); raf = 0; render(); state(); }
  listen(window, 'blur', () => { touchId = null; });
  listen(document, 'visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; pts.length = 0; rips.length = 0; state(); } else wake(); });
  listen(media, 'change', () => { opening = false; if (media.matches) lt = SETTLED; quiet(); wake(); });
  listen(canvas, 'webglcontextlost', event => { event.preventDefault(); lost = true; cancelAnimationFrame(raf); raf = 0; fallback('WebGL 上下文已丢失，等待恢复。'); });
  listen(canvas, 'webglcontextrestored', () => { if (disposed) return; lost = false; release(); setup(); rebuildMark(); render(); wake(); });
  const resize = new ResizeObserver(() => render()); resize.observe(root);
  const sight = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting;
    if (!visible) { cancelAnimationFrame(raf); raf = 0; state(); } else wake();
  }) : null;
  sight?.observe(root);

  // ---------- API ----------
  function update(patch = {}) {
    if (disposed) return api;
    for (const [key, value] of Object.entries(patch)) {
      if (limits[key]) { const n = Number(value); if (Number.isFinite(n)) config[key] = Math.min(limits[key][1], Math.max(limits[key][0], key === 'seed' || key === 'cell' ? Math.round(n) : n)); }
      else if ((key === 'background' || key === 'ink') && /^#[0-9a-f]{6}$/i.test(value)) config[key] = value.toLowerCase();
      else if (key === 'mark' && marks.includes(value)) config.mark = value;
      else if (key === 'image' && typeof value === 'string') config.image = value;
      else if (['knockout', 'animate', 'interactive'].includes(key)) config[key] = Boolean(value);
      else if (key === 'phrase' && typeof value === 'string') {
        const clean = [...value.toUpperCase()].filter(char => GLYPHS.includes(char)).slice(0, 32).join('');
        config.phrase = clean.trim() ? clean : defaults.phrase;
      }
    }
    if (!config.interactive) { pts.length = 0; rips.length = 0; }
    root.style.setProperty('--corona-background', config.background);
    if (gl && !lost) { phrase(); rebuildMark(); render(); }
    wake(); return api;
  }
  function play(on = true) { config.animate = Boolean(on); wake(); return api; }
  function open() { if (media.matches) return api; lt = 0; ft = 0; pts.length = 0; rips.length = 0; opening = true; wake(); return api; }
  function reset() { opening = false; lt = SETTLED; ft = 0; quiet(); wake(); return api; } // back to the settled frame; flow keeps its setting
  function destroy() {
    if (disposed) return;
    cancelAnimationFrame(raf); raf = 0; disposed = true; maskJob++;
    resize.disconnect(); sight?.disconnect(); listeners.splice(0).forEach(remove => remove()); release();
    gl = null; // keep the context itself: a repeat mount on the same canvas reuses it
    if (oldTab === null) root.removeAttribute('tabindex'); else root.setAttribute('tabindex', oldTab);
    root.dataset.motion = 'destroyed'; if (root.libraryComponent === api) delete root.libraryComponent;
  }
  const api = { update, play, open, reset, destroy, getConfig:() => ({ ...config }), defaults:{ ...defaults }, glyphs:GLYPHS.join('') };
  setup();
  root.libraryComponent = api;
  update({ ...options });
  return api;
};
