/* Pictures sampled into a depth point cloud. WebGL points kick out, regather and blow off like sand. */
function mountSandGather(root, initial = {}) {
  const KEYS = ['logo', 'wordmark', 'trio', 'orb', 'rings', 'photo', 'none'];
  const defaults = { pictures: ['logo', 'trio', 'orb', 'rings'], logo: '', photo: '', text: '31Library', invert: false, count: 90000, blow: 1, kick: 1, gather: 1, depth: 1, size: 1, color: '#f2f0ea', travel: 'swarm', tracking: true, links: true, theme: 'dark' };
  const S = 256, TRACKERS = 8, FIT = .64;
  const canvas = root.querySelector('.gather-points'), overlay = root.querySelector('.gather-marks'), ink = overlay.getContext('2d');
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: true });
  const media = matchMedia('(prefers-reduced-motion: reduce)'), events = new AbortController();
  let config = normalize({ ...defaults, ...initial }), destroyed = false, lost = false, available = Boolean(gl);
  let frame = 0, previous = 0, time = 0, hover = 0, hoverTarget = 0, line = 0, lineTarget = 0, yaw = 0, pitch = 0, drag = null;
  let index = 0, transition = null, morph = 0, ratio = 1, trackers = [], seeds, from, to, program, buffers = {}, uniforms = {}, attributes = {};
  const rasters = new Map(), images = {};

  function normalize(value) {
    const next = { ...defaults, ...value };
    next.pictures = Array.from({ length: 4 }, (_, i) => KEYS.includes(next.pictures?.[i]) ? next.pictures[i] : 'none');
    if (next.pictures.every(key => key === 'none')) next.pictures[0] = 'logo';
    for (const key of ['logo', 'photo']) next[key] = typeof next[key] === 'string' && !/^\s*javascript:/i.test(next[key]) ? next[key] : '';
    next.text = String(next.text ?? '').slice(0, 24) || defaults.text;
    next.count = Number.isFinite(Number(next.count)) ? Math.round(Math.max(10000, Math.min(160000, Number(next.count))) / 1000) * 1000 : defaults.count;
    for (const [key, min, max] of [['blow', 0, 2], ['kick', .2, 2], ['gather', .2, 2], ['depth', 0, 2], ['size', .5, 2.5]]) next[key] = Number.isFinite(Number(next[key])) ? Math.max(min, Math.min(max, Number(next[key]))) : defaults[key];
    next.color = /^#[a-f\d]{6}$/i.test(next.color || '') ? next.color.toLowerCase() : defaults.color;
    next.travel = next.travel === 'melt' ? 'melt' : 'swarm';
    next.theme = next.theme === 'light' ? 'light' : 'dark';
    for (const key of ['invert', 'tracking', 'links']) next[key] = Boolean(next[key]);
    return next;
  }
  const active = () => config.pictures.filter(key => key !== 'none');
  function random(seed) { return () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* Each picture becomes a brightness field (where sand lands) and a softened height field (how far it stands out). */
  function picture(key) {
    if (rasters.has(key)) return rasters.get(key);
    const c = document.createElement('canvas'); c.width = c.height = S;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, S, S); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#fff';
    let image = null;
    if (key === 'logo' || key === 'photo') {
      const record = images[key];
      if (config[key] && !record?.failed) {
        if (!record?.ready) return null;
        image = record.image;
      } else if (key === 'photo') return null;
    }
    let box = null;
    if (image) {
      const scale = Math.min(S * .9 / (image.naturalWidth || 1), S * .9 / (image.naturalHeight || 1)), w = image.naturalWidth * scale, h = image.naturalHeight * scale;
      box = { left: Math.ceil((S - w) / 2) + 1, top: Math.ceil((S - h) / 2) + 1, right: Math.floor((S + w) / 2) - 2, bottom: Math.floor((S + h) / 2) - 2 };
      ctx.clearRect(0, 0, S, S); ctx.imageSmoothingQuality = "high"; ctx.drawImage(image, (S - w) / 2, (S - h) / 2, w, h);
    } else if (key === 'logo') {
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(48, 48, 160, 160, 34) : ctx.rect(48, 48, 160, 160); ctx.fill();
      ctx.fillStyle = '#000'; ctx.font = '700 96px Inter, "Helvetica Neue", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('31', S / 2, S / 2 + 4);
    } else if (key === 'wordmark') {
      ctx.font = '700 80px Inter, "Helvetica Neue", Arial, sans-serif'; const width = ctx.measureText(config.text).width || 1;
      ctx.font = '700 ' + Math.min(96, 80 * S * .94 / width) + 'px Inter, "Helvetica Neue", Arial, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(config.text, S / 2, S / 2);
    } else if (key === 'trio') {
      ctx.beginPath(); ctx.arc(52, 128, 38, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(128, 88); ctx.lineTo(172, 166); ctx.lineTo(84, 166); ctx.closePath(); ctx.fill();
      ctx.fillRect(170, 92, 72, 72);
    } else if (key === 'orb') {
      const g = ctx.createRadialGradient(100, 96, 6, 128, 128, 100); g.addColorStop(0, '#fff'); g.addColorStop(.55, '#b8b8b8'); g.addColorStop(.92, '#4a4a4a'); g.addColorStop(1, '#262626');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(128, 128, 98, 0, Math.PI * 2); ctx.fill();
      const pits = random(31); ctx.fillStyle = 'rgba(0,0,0,.16)';
      for (let i = 0; i < 18; i++) { const a = pits() * Math.PI * 2, r = Math.sqrt(pits()) * 80; ctx.beginPath(); ctx.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 3 + pits() * 12, 0, Math.PI * 2); ctx.fill(); }
    } else if (key === 'rings') {
      for (let r = 14; r < 122; r += 13) { ctx.lineWidth = 6 - r / 30; ctx.globalAlpha = 1 - r / 150; ctx.beginPath(); ctx.arc(128, 128, r, 0, Math.PI * 2); ctx.stroke(); }
      ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(128, 128, 6, 0, Math.PI * 2); ctx.fill();
    }
    const data = ctx.getImageData(0, 0, S, S).data, light = new Float32Array(S * S);
    if (image) {
      // Logos with transparency use alpha as shape; ink-on-paper pictures turn their dark parts into sand.
      let alpha = 0, opaque = 0, holes = 0, inside = 0, edge = 0, edges = 0;
      for (let i = 0; i < S * S; i++) {
        const a = data[i * 4 + 3] / 255, l = (data[i * 4] * .299 + data[i * 4 + 1] * .587 + data[i * 4 + 2] * .114) / 255, x = i % S, y = (i / S) | 0;
        alpha += a; opaque += l * a;
        if (x < box.left || y < box.top || x > box.right || y > box.bottom) continue;
        inside++; if (a < .9) holes++;
        if (x < box.left + 3 || y < box.top + 3 || x > box.right - 3 || y > box.bottom - 3) { edge += l; edges++; }
      }
      const cutout = holes > inside * .02, darkInk = cutout ? opaque / Math.max(1, alpha) < .5 : edges > 0 && edge / edges > .5;
      for (let i = 0; i < S * S; i++) {
        const a = data[i * 4 + 3] / 255, l = (data[i * 4] * .299 + data[i * 4 + 1] * .587 + data[i * 4 + 2] * .114) / 255;
        let v = cutout ? a * (darkInk ? 1 - l : l) : (darkInk ? 1 - l : l);
        if (config.invert) v = cutout ? a * (1 - v / Math.max(a, .001)) : 1 - v;
        light[i] = Math.max(0, Math.min(1, v));
      }
    } else for (let i = 0; i < S * S; i++) light[i] = data[i * 4] / 255;
    const height = new Float32Array(light), swap = new Float32Array(S * S), radius = 9;
    for (let pass = 0; pass < 4; pass++) {
      const source = pass % 2 ? swap : height, target = pass % 2 ? height : swap, horizontal = pass % 2 === 0;
      for (let row = 0; row < S; row++) {
        let sum = 0;
        for (let k = -radius; k <= radius; k++) { const j = Math.max(0, Math.min(S - 1, k)); sum += source[horizontal ? row * S + j : j * S + row]; }
        for (let col = 0; col < S; col++) {
          target[horizontal ? row * S + col : col * S + row] = sum / (radius * 2 + 1);
          const out = Math.max(0, col - radius), add = Math.min(S - 1, col + radius + 1);
          sum += source[horizontal ? row * S + add : add * S + row] - source[horizontal ? row * S + out : out * S + row];
        }
      }
    }
    let peak = .001; for (let i = 0; i < S * S; i++) peak = Math.max(peak, height[i]);
    for (let i = 0; i < S * S; i++) height[i] = .55 * height[i] / peak + .45 * light[i];
    // A soft top-left light across the height field gives flat logos the relief of a sand cast.
    const shade = new Float32Array(S * S), cumulative = new Float64Array(S * S); let total = 0;
    for (let i = 0; i < S * S; i++) {
      const x = i % S, y = (i / S) | 0, dx = (height[y * S + Math.min(S - 1, x + 1)] - height[y * S + Math.max(0, x - 1)]) * 7, dy = (height[Math.min(S - 1, y + 1) * S + x] - height[Math.max(0, y - 1) * S + x]) * 7;
      const lambert = (dx * .5 + dy * .55 + .67) / Math.hypot(dx, dy, 1);
      shade[i] = light[i] * Math.max(.35, Math.min(1, .3 + .75 * lambert));
      const v = light[i] > .06 ? Math.pow(light[i], 1.15) : 0; total += v; cumulative[i] = total;
    }
    const result = total > 0 ? { light: shade, height, cumulative, total } : null;
    rasters.set(key, result); return result;
  }
  function sample(key, salt) {
    const field = picture(key); if (!field) return null;
    const out = new Float32Array(config.count * 4), rand = random(salt * 7919 + config.count);
    for (let i = 0; i < config.count; i++) {
      const target = rand() * field.total; let low = 0, high = S * S - 1;
      while (low < high) { const mid = (low + high) >> 1; if (field.cumulative[mid] < target) low = mid + 1; else high = mid; }
      out[i * 4] = ((low % S) + rand()) / S * 2 - 1; out[i * 4 + 1] = 1 - (((low / S) | 0) + rand()) / S * 2;
      out[i * 4 + 2] = field.height[low]; out[i * 4 + 3] = field.light[low];
    }
    return out;
  }
  // Trackers lock onto grains spread across the picture, picked by farthest-point sampling.
  function lockTrackers(data) {
    trackers = []; if (!data) return;
    const n = data.length / 4, step = Math.max(1, Math.floor(n / 360)), candidates = [];
    for (let i = 0; i < n; i += step) candidates.push(i);
    let best = candidates.reduce((a, b) => data[b * 4] - data[b * 4 + 1] < data[a * 4] - data[a * 4 + 1] ? b : a, candidates[0]);
    const gap = new Float32Array(candidates.length).fill(Infinity);
    while (trackers.length < TRACKERS && best !== undefined) {
      trackers.push(best); let far = -1, pick;
      candidates.forEach((i, k) => { gap[k] = Math.min(gap[k], Math.hypot(data[i * 4] - data[best * 4], (data[i * 4 + 1] - data[best * 4 + 1]) * 1.6)); if (gap[k] > far) { far = gap[k]; pick = i; } });
      best = far > 0 ? pick : undefined;
    }
  }
  // Nearby travel keeps both clouds in the same spatial order, so each grain moves to the matching part.
  function spatial(data) {
    const n = data.length / 4, keys = new Uint32Array(n), order = new Uint32Array(n).map((_, i) => i);
    const spread = v => { v &= 1023; v = (v | (v << 8)) & 0x00ff00ff; v = (v | (v << 4)) & 0x0f0f0f0f; v = (v | (v << 2)) & 0x33333333; return (v | (v << 1)) & 0x55555555; };
    for (let i = 0; i < n; i++) keys[i] = (spread(Math.round((data[i * 4] + 1) * 511.5)) | (spread(Math.round((data[i * 4 + 1] + 1) * 511.5)) << 1)) >>> 0;
    order.sort((a, b) => keys[a] - keys[b]);
    const sorted = new Float32Array(data.length);
    order.forEach((source, i) => sorted.set(data.subarray(source * 4, source * 4 + 4), i * 4));
    return sorted;
  }

  const vertex = `attribute vec4 aFrom;attribute vec4 aTo;attribute vec4 aSeed;
uniform float uMorph,uSpread,uDepth,uTime,uBlow,uLine,uSize,uScaleX,uScaleY;uniform mat3 uRot;
varying float vAlpha;varying float vShade;
vec3 lift(vec4 p){return vec3(p.xy,(p.z-.45)*uDepth*.9+(aSeed.w-.5)*.035*uDepth);}
void main(){
  vec3 a=lift(aFrom),b=lift(aTo);
  float t=clamp(uMorph*1.3-aSeed.x*.3,0.,1.),u=1.-t;
  vec3 dir=normalize(vec3(aSeed.y-.5,aSeed.z-.5,aSeed.w-.5)+.0001),mid=(a+b)*.5;
  vec3 c=mid+(dir*(.35+aSeed.x*.9)+vec3(mid.xy*.4,0.))*uSpread;
  vec3 p=u*u*a+2.*u*t*c+t*t*b;
  float zone=smoothstep(-.04,.3,p.x-uLine),amt=zone*step(aSeed.y,.1+.5*zone)*uBlow;
  float life=fract(uTime*(.16+.3*aSeed.z)+aSeed.w*5.3),l=life*sqrt(life);
  vec3 wind=vec3(.75+aSeed.x*.9,(aSeed.z-.4)*.45,(aSeed.x-.5)*.9);
  vec3 swirl=vec3(sin(uTime*1.6+aSeed.x*40.),cos(uTime*1.2+aSeed.y*40.),sin(uTime+aSeed.z*30.))*.045;
  p+=amt*(wind*l*1.25+swirl*l);
  vec3 q=uRot*p;float persp=3./(3.-q.z);
  gl_Position=vec4(q.x*uScaleX*persp,q.y*uScaleY*persp,0.,1.);
  gl_PointSize=uSize*persp;
  vAlpha=(1.-amt*smoothstep(.45,1.,life))*(1.-.3*sin(3.14159*t)*step(.01,uSpread));
  vShade=(.42+.58*mix(aFrom.w,aTo.w,t))*clamp(.82+.45*q.z,.45,1.25)*(.5+.7*aSeed.z);
}`;
  const fragment = `precision mediump float;uniform vec3 uColor;uniform float uLight;varying float vAlpha;varying float vShade;
void main(){vec2 d=gl_PointCoord-.5;float edge=1.-smoothstep(.2,.25,dot(d,d));
if(uLight>.5)gl_FragColor=vec4(uColor,vAlpha*vShade*.62*edge);else gl_FragColor=vec4(uColor*vShade,vAlpha*.5*edge);}`;
  function compile(type, source) {
    const shader = gl.createShader(type); gl.shaderSource(shader, source); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { const message = gl.getShaderInfoLog(shader); gl.deleteShader(shader); throw new Error(message); }
    return shader;
  }
  function initialize() {
    const shaders = [];
    try {
      program = gl.createProgram(); shaders.push(compile(gl.VERTEX_SHADER, vertex), compile(gl.FRAGMENT_SHADER, fragment));
      shaders.forEach(shader => gl.attachShader(program, shader)); gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
      for (const name of ['aFrom', 'aTo', 'aSeed']) { buffers[name] = gl.createBuffer(); attributes[name] = gl.getAttribLocation(program, name); }
      for (const name of ['uMorph', 'uSpread', 'uDepth', 'uTime', 'uBlow', 'uLine', 'uSize', 'uScaleX', 'uScaleY', 'uRot', 'uColor', 'uLight']) uniforms[name] = gl.getUniformLocation(program, name);
      available = true;
    } catch (error) { available = false; console.warn('Sand Gather: static canvas fallback.', error); }
    finally { shaders.forEach(shader => gl.deleteShader(shader)); }
  }
  function upload(name, data) { if (available && !lost && data) { gl.bindBuffer(gl.ARRAY_BUFFER, buffers[name]); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); } }
  function rebuild() {
    finish(false);
    const rand = random(97 + config.count); seeds = new Float32Array(config.count * 4).map(() => rand());
    const list = active(); index = Math.min(index, list.length - 1);
    const data = sample(list[index], index + 1);
    from = to = data && config.travel === 'melt' ? spatial(data) : data; lockTrackers(to);
    upload('aSeed', seeds); upload('aFrom', from); upload('aTo', to); morph = 0; draw(); emit();
  }
  function finish(redraw = true) {
    if (!transition) return;
    from = to; index = transition.target; transition = null; morph = 0; upload('aFrom', from);
    if (redraw) { draw(); emit(); }
  }
  function next(step = 1) {
    if (destroyed) return;
    finish(false);
    const list = active(), target = (index + step + list.length) % list.length;
    let data = sample(list[target], target + 1 + Math.floor(time * 1000) % 97);
    if (!data) return;
    if (config.travel === 'melt') { data = spatial(data); if (from) from = spatial(from); }
    lockTrackers(data);
    if (!from || media.matches) { from = to = data; index = target; upload('aFrom', from); upload('aTo', to); morph = 0; draw(); emit(); return; }
    to = data; upload('aFrom', from); upload('aTo', to);
    transition = { target, elapsed: 0, kick: .55 / config.kick, gather: 1.7 / config.gather };
    emit(); schedule();
  }
  function rotation() {
    const y = yaw + (media.matches ? 0 : Math.sin(time * .45) * .1 * hover), x = pitch, cy = Math.cos(y), sy = Math.sin(y), cx = Math.cos(x), sx = Math.sin(x);
    return [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy];
  }
  function project(i, m) {
    const s = i * 4, w = overlay.width / ratio, h = overlay.height / ratio, depth = config.depth;
    const lift = (d, j) => [d[j], d[j + 1], (d[j + 2] - .45) * depth * .9 + (seeds[s + 3] - .5) * .035 * depth];
    const a = lift(from, s), b = lift(to, s), t = Math.max(0, Math.min(1, morph * 1.3 - seeds[s] * .3)), u = 1 - t;
    const dir = [seeds[s + 1] - .5, seeds[s + 2] - .5, seeds[s + 3] - .5], length = Math.hypot(...dir) || 1, spread = transition ? (config.travel === 'melt' ? .08 : 1) : 0;
    const p = a.map((value, k) => { const mid = (value + b[k]) / 2, c = mid + (dir[k] / length * (.35 + seeds[s] * .9) + (k < 2 ? mid * .4 : 0)) * spread; return u * u * value + 2 * u * t * c + t * t * b[k]; });
    const q = [0, 1, 2].map(k => m[k] * p[0] + m[k + 3] * p[1] + m[k + 6] * p[2]), persp = 3 / (3 - q[2]);
    return { x: (q[0] * FIT * h / w * persp * .5 + .5) * w, y: (.5 - q[1] * FIT * persp * .5) * h, p };
  }
  function drawMarks(m) {
    const w = overlay.width / ratio, h = overlay.height / ratio, light = config.theme === 'light';
    ink.setTransform(ratio, 0, 0, ratio, 0, 0); ink.clearRect(0, 0, w, h);
    if (!from) return;
    if (!available) {
      ink.fillStyle = light ? '#1b1d22' : config.color;
      for (let i = 0; i < config.count; i += 3) { const p = project(i, m); ink.fillRect(p.x, p.y, 1, 1); }
    }
    if (!config.tracking && !config.links) return;
    const marks = trackers.map(i => project(i, m));
    const stroke = light ? 'rgba(27,29,34,' : 'rgba(236,236,230,', compact = root.dataset.cover === 'true' || w < 520;
    ink.lineWidth = 1;
    if (config.links) {
      ink.strokeStyle = stroke + '.28)'; ink.beginPath();
      // Each tracker reaches only its two nearest neighbours, keeping the web readable.
      marks.forEach(a => marks.filter(b => b !== a).sort((b, c) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(a.x - c.x, a.y - c.y)).slice(0, 2).forEach(b => { ink.moveTo(a.x, a.y); ink.lineTo(b.x, b.y); }));
      ink.stroke();
    }
    if (!config.tracking) return;
    ink.strokeStyle = stroke + '.78)'; ink.fillStyle = stroke + '.82)'; ink.font = '10px Cousine, ui-monospace, Menlo, monospace'; ink.textBaseline = 'middle';
    const sign = v => (v < 0 ? '-' : '+') + Math.abs(v).toFixed(2), placed = [];
    marks.forEach((mark, k) => {
      const r = compact ? 6 : 8, x = Math.round(mark.x) + .5, y = Math.round(mark.y) + .5;
      ink.beginPath();
      for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { ink.moveTo(x + dx * r, y + dy * (r - 4)); ink.lineTo(x + dx * r, y + dy * r); ink.lineTo(x + dx * (r - 4), y + dy * r); }
      ink.stroke(); ink.fillRect(x - .5, y - .5, 1.5, 1.5);
      if (compact) return;
      const label = String(k + 1).padStart(2, '0') + ' ' + mark.p.map(sign).join(' '), width = ink.measureText(label).width, left = x + r + 5 + width > w - 6 ? x - r - 5 - width : x + r + 5, top = y - r - 5;
      if (placed.some(b => left < b.right && left + width > b.left && top < b.top + 12 && top + 12 > b.top)) return;
      placed.push({ left, right: left + width, top }); ink.fillText(label, left, y - r + 1);
    });
  }
  function draw() {
    if (destroyed || lost) return;
    root.dataset.theme = config.theme;
    const m = rotation(), light = config.theme === 'light';
    if (available && program) {
      const w = canvas.width, h = canvas.height;
      gl.viewport(0, 0, w, h); if (light) gl.clearColor(.965, .965, .955, 1); else gl.clearColor(.02, .02, .022, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      if (from) {
        gl.useProgram(program); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, light ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE);
        for (const name of ['aFrom', 'aTo', 'aSeed']) { gl.bindBuffer(gl.ARRAY_BUFFER, buffers[name]); gl.enableVertexAttribArray(attributes[name]); gl.vertexAttribPointer(attributes[name], 4, gl.FLOAT, false, 0, 0); }
        const rgb = config.color.match(/[a-f\d]{2}/gi).map(value => parseInt(value, 16) / 255), dark = rgb[0] * .3 + rgb[1] * .59 + rgb[2] * .11 > .55;
        gl.uniform3fv(uniforms.uColor, light && dark ? [.1, .11, .13] : rgb); gl.uniform1f(uniforms.uLight, light ? 1 : 0);
        gl.uniform1f(uniforms.uMorph, morph); gl.uniform1f(uniforms.uSpread, transition ? (config.travel === 'melt' ? .08 : 1) : 0);
        gl.uniform1f(uniforms.uDepth, config.depth); gl.uniform1f(uniforms.uTime, time); gl.uniform1f(uniforms.uBlow, media.matches ? 0 : hover * config.blow);
        gl.uniform1f(uniforms.uLine, line); gl.uniform1f(uniforms.uSize, config.size * 1.35 * ratio);
        gl.uniform1f(uniforms.uScaleX, FIT * h / w); gl.uniform1f(uniforms.uScaleY, FIT); gl.uniformMatrix3fv(uniforms.uRot, false, m);
        gl.drawArrays(gl.POINTS, 0, config.count);
      }
    }
    drawMarks(m);
  }
  const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  function busy() { return Boolean(transition || drag || (!media.matches && (hoverTarget || hover > .002)) || Math.abs(yaw) + Math.abs(pitch) > .001); }
  function tick(now) {
    frame = 0;
    if (destroyed || lost || document.hidden) return;
    const dt = Math.min((now - previous) / 1000, .05); previous = now;
    if (!media.matches) {
      hover += (hoverTarget - hover) * (1 - Math.exp(-dt * 3.2)); line += (lineTarget - line) * (1 - Math.exp(-dt * 6));
      if (hover > .002 || hoverTarget) time += dt; else { hover = 0; time = 0; }
      if (!drag) { const k = Math.exp(-dt * 3.5); yaw *= k; pitch *= k; if (Math.abs(yaw) + Math.abs(pitch) <= .001) yaw = pitch = 0; }
    } else { hover = 0; if (!drag) yaw = pitch = 0; }
    if (transition) {
      transition.elapsed += dt; const { elapsed, kick, gather } = transition;
      morph = elapsed < kick ? .42 * (1 - Math.pow(1 - elapsed / kick, 3)) : .42 + .58 * ease(Math.min(1, (elapsed - kick) / gather));
      if (elapsed >= kick + gather) finish(false), emit();
    }
    draw();
    if (busy()) frame = requestAnimationFrame(tick);
  }
  function schedule() { if (!frame && !destroyed && !lost && !document.hidden && busy()) { previous = performance.now(); frame = requestAnimationFrame(tick); } }
  function stop() { cancelAnimationFrame(frame); frame = 0; }
  function emit() { const list = active(); root.dispatchEvent(new CustomEvent('gatherstate', { detail: { index: transition ? transition.target : index, total: list.length, key: list[transition ? transition.target : index], moving: Boolean(transition) } })); }
  function clear() { hoverTarget = hover = 0; time = 0; drag = null; yaw = pitch = 0; stop(); finish(false); draw(); emit(); }
  function resize() {
    if (destroyed) return;
    ratio = Math.min(devicePixelRatio || 1, 2);
    const width = Math.max(1, root.clientWidth || 600), height = Math.max(1, root.clientHeight || width * .6);
    canvas.width = overlay.width = Math.round(width * ratio); canvas.height = overlay.height = Math.round(height * ratio); draw();
  }
  function pointerLine(event) {
    const box = root.getBoundingClientRect?.(); if (!box?.width) return;
    lineTarget = ((event.clientX - box.left) / box.width * 2 - 1) / (FIT * box.height / box.width);
  }
  function load(key) {
    const src = config[key];
    if (!src) { delete images[key]; return; }
    if (images[key]?.src === src) return;
    const record = images[key] = { src, ready: false, failed: false, image: new Image() };
    record.image.decoding = 'async';
    record.image.onload = () => { if (destroyed || images[key] !== record) return; record.ready = true; rasters.delete(key); if (active().includes(key)) rebuild(); };
    record.image.onerror = () => { if (destroyed || images[key] !== record) return; record.failed = true; rasters.delete(key); if (active().includes(key)) rebuild(); };
    record.image.src = src;
  }
  const on = (target, name, fn, options = {}) => target.addEventListener(name, fn, { ...options, signal: events.signal });
  on(root, 'pointerenter', event => { if (event.pointerType === 'touch') return; pointerLine(event); line = lineTarget; hoverTarget = 1; schedule(); });
  on(root, 'pointermove', event => {
    if (event.pointerType !== 'touch') pointerLine(event);
    if (drag && drag.id === event.pointerId) {
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (Math.hypot(dx, dy) > 5) drag.moved = true;
      if (drag.moved) { yaw = Math.max(-1.2, Math.min(1.2, drag.yaw + dx * .008)); pitch = Math.max(-.8, Math.min(.8, drag.pitch + dy * .006)); if (media.matches) draw(); }
    }
  });
  on(root, 'pointerdown', event => { if (event.button > 0) return; drag = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw, pitch, moved: false }; root.setPointerCapture?.(event.pointerId); schedule(); });
  on(root, 'pointerup', event => { if (!drag || drag.id !== event.pointerId) return; const moved = drag.moved; drag = null; if (!moved) next(); else schedule(); if (media.matches) { yaw = pitch = 0; draw(); } });
  on(root, 'pointerleave', () => { hoverTarget = 0; if (root.dataset.cover === 'true') clear(); else schedule(); });
  on(root, 'pointercancel', clear);
  on(root, 'keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); if (!event.repeat) next(); } });
  on(window, 'blur', clear); on(window, 'pagehide', clear);
  on(document, 'visibilitychange', () => { if (document.hidden) clear(); });
  on(media, 'change', () => { clear(); });
  on(canvas, 'webglcontextlost', event => { event.preventDefault(); lost = true; stop(); });
  on(canvas, 'webglcontextrestored', () => { if (!destroyed) { lost = false; buffers = {}; initialize(); upload('aSeed', seeds); upload('aFrom', from); upload('aTo', to); draw(); schedule(); } });
  if (gl) initialize();
  load('logo'); load('photo'); resize(); rebuild();
  const observer = new ResizeObserver(resize); observer.observe(root);
  document.fonts?.ready.then(() => { if (!destroyed) { rasters.delete('wordmark'); rasters.delete('logo'); if (!transition) rebuild(); } });
  const api = {
    getConfig: () => ({ ...config, pictures: [...config.pictures] }), next: () => next(), clear,
    // Jumps to a picture in the active sequence without the scatter, for parameter-driven changes.
    show(target) { if (destroyed) return; finish(false); const list = active(); index = Math.max(0, Math.min(list.length - 1, Math.round(Number(target)) || 0)); rebuild(); },
    update(values) {
      if (destroyed) return;
      const old = config; config = normalize({ ...config, ...values });
      const changed = key => JSON.stringify(old[key]) !== JSON.stringify(config[key]);
      if (changed('text')) rasters.delete('wordmark');
      if (changed('invert')) { rasters.delete('logo'); rasters.delete('photo'); }
      for (const key of ['logo', 'photo']) if (changed(key)) { rasters.delete(key); load(key); }
      if (['pictures', 'logo', 'photo', 'text', 'invert', 'count', 'travel'].some(changed)) rebuild(); else draw();
    },
    reset() { const theme = config.theme; stop(); transition = null; index = 0; api.update({ ...defaults, logo: initial.logo || '', photo: initial.photo || '', theme }); clear(); },
    destroy() {
      if (destroyed) return; destroyed = true; stop(); events.abort(); observer.disconnect();
      for (const record of Object.values(images)) record.image.onload = record.image.onerror = null;
      if (gl && !lost && program) { Object.values(buffers).forEach(buffer => gl.deleteBuffer(buffer)); gl.deleteProgram(program); }
      if (root.libraryComponent === api) delete root.libraryComponent;
    }
  };
  root.libraryComponent = api; return api;
}
