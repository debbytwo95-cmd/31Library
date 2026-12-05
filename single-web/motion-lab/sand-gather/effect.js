/* Pictures sampled into a depth point cloud. WebGL points breathe, kick out, regather and blow off like sand. */
function mountSandGather(root, initial = {}) {
  const KEYS = ['logo', 'wordmark', 'trio', 'orb', 'rings', 'photo', 'none'];
  const defaults = { pictures: ['logo', 'trio', 'orb', 'rings'], logo: '', photo: '', text: '31Library', invert: false, count: 90000, blow: 1, float: 1, line: 0, angle: 8, kick: 1, gather: 1, depth: 1, size: 1, color: '#f2f0ea', travel: 'swarm', tracking: true, links: true, scan: false, trails: false, marks: true, density: 'sparse', theme: 'dark' };
  const S = 256, FIT = .64, FRAME = 1.1, SCAN = 8, TAIL = .26;
  const canvas = root.querySelector('.gather-points'), overlay = root.querySelector('.gather-marks'), ink = overlay.getContext('2d');
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: true });
  const media = matchMedia('(prefers-reduced-motion: reduce)'), events = new AbortController();
  let config = normalize({ ...defaults, ...initial }), destroyed = false, lost = false, available = Boolean(gl);
  let frame = 0, previous = 0, time = 0, life = 0, hovering = false, paused = false, visible = true, wake = [], pointer = null, yaw = 0, pitch = 0, zoom = 1, zoomTarget = 1, drag = null;
  let index = 0, transition = null, morph = 0, ratio = 1, trackers = [], step = 1, seeds, from, to, program, buffers = {}, uniforms = {}, attributes = {};
  const rasters = new Map(), images = {};

  function normalize(value) {
    const next = { ...defaults, ...value };
    next.pictures = Array.from({ length: 4 }, (_, i) => KEYS.includes(next.pictures?.[i]) ? next.pictures[i] : 'none');
    if (next.pictures.every(key => key === 'none')) next.pictures[0] = 'logo';
    for (const key of ['logo', 'photo']) next[key] = typeof next[key] === 'string' && !/^\s*javascript:/i.test(next[key]) ? next[key] : '';
    next.text = String(next.text ?? '').slice(0, 24) || defaults.text;
    next.count = Number.isFinite(Number(next.count)) ? Math.round(Math.max(10000, Math.min(160000, Number(next.count))) / 1000) * 1000 : defaults.count;
    for (const [key, min, max] of [['blow', 0, 2], ['float', 0, 2], ['line', -1, 1], ['angle', -45, 45], ['kick', .2, 2], ['gather', .2, 2], ['depth', 0, 2], ['size', .5, 2.5]]) next[key] = Number.isFinite(Number(next[key])) ? Math.max(min, Math.min(max, Number(next[key]))) : defaults[key];
    next.color = /^#[a-f\d]{6}$/i.test(next.color || '') ? next.color.toLowerCase() : defaults.color;
    next.travel = next.travel === 'melt' ? 'melt' : 'swarm';
    next.theme = next.theme === 'light' ? 'light' : 'dark';
    for (const key of ['invert', 'tracking', 'links', 'scan', 'trails', 'marks']) next[key] = Boolean(next[key]);
    next.density = next.density === 'dense' ? 'dense' : 'sparse';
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
  /* Trackers: fixed ones lock onto grains spread across the picture (farthest-point sampling); riders follow a grain
     that is blowing away and pick a new one each time it re-forms. After a new picture each tracker seeks for a moment,
     hopping, then locks with a short flash. */
  function lockTrackers(data, delay = 0) {
    const old = trackers; trackers = []; if (!data) return;
    const fixed = config.density === 'dense' ? 24 : 8, riders = config.density === 'dense' ? 6 : 3;
    const n = data.length / 4, stride = Math.max(1, Math.floor(n / 420)), candidates = [], chosen = [];
    for (let i = 0; i < n; i += stride) candidates.push(i);
    let best = candidates.reduce((a, b) => data[b * 4] - data[b * 4 + 1] < data[a * 4] - data[a * 4 + 1] ? b : a, candidates[0]);
    const gap = new Float32Array(candidates.length).fill(Infinity);
    while (chosen.length < fixed && best !== undefined) {
      chosen.push(best); let far = -1, pick;
      candidates.forEach((i, k) => { gap[k] = Math.min(gap[k], Math.hypot(data[i * 4] - data[best * 4], (data[i * 4 + 1] - data[best * 4 + 1]) * 1.6)); if (gap[k] > far) { far = gap[k]; pick = i; } });
      best = far > 0 ? pick : undefined;
    }
    for (let k = 0; k < fixed + riders; k++) {
      const previous = old[k] || {};
      trackers.push({ id: k + 1, ride: k >= chosen.length, i: k < chosen.length ? chosen[k] : -1, cycle: null, sx: previous.sx, sy: previous.sy, hx: previous.sx, hy: previous.sy, hopAt: 0, lockAt: time + delay * (.5 + .45 * Math.random()), rand: Math.random() });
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

  /* Motion follows the reference's behaviour, re-implemented: the picture breathes on a slow asymmetric cycle,
     the camera sways, resting grains stir, and past a tilted drift line each grain lingers, lets go, thins out on the wind
     and forms at home again. The pointer leaves a short wake that pushes grains aside. */
  const NAMES = { logo: '标志', wordmark: '字标', trio: '三形', orb: '球体', rings: '环纹', photo: '花影' };
  const vertex = `attribute vec4 aFrom;attribute vec4 aTo;attribute vec4 aSeed;attribute float aTail;
uniform float uTail,uPass;uniform vec2 uScan;uniform float uMorph,uSpread,uDepth,uTime,uBlow,uBreath,uStir,uSize,uScaleX,uScaleY,uAspect;uniform vec4 uLine;uniform vec4 uBrush[6];uniform mat3 uRot;
varying float vAlpha;varying float vShade;
vec3 lift(vec4 p){return vec3(p.xy,(p.z-.45)*uDepth*.9+(aSeed.w-.5)*.035*uDepth);}
vec3 field(vec3 q,float t){return .5*vec3(sin(q.y*2.2+t)+sin(q.z*3.+q.x-t*.7),sin(q.x*2.6-t*.8)+sin(q.z*2.8+q.y+t*.6),sin(q.x*3.2+t*.5)+sin(q.y*3.6-t));}
void main(){
  vec3 a=lift(aFrom),b=lift(aTo);
  float t=clamp(uMorph*1.3-aSeed.x*.3,0.,1.),u=1.-t;
  vec3 dir=normalize(vec3(aSeed.y-.5,aSeed.z-.5,aSeed.w-.5)+.0001),mid=(a+b)*.5;
  vec3 c=mid+(dir*(.35+aSeed.x*.9)+vec3(mid.xy*.4,0.))*uSpread;
  vec3 p=u*u*a+2.*u*t*c+t*t*b;
  p.xy*=1.+.011*uBreath;p.z=p.z*(1.+.1*uBreath)+.014*uBreath;
  p+=field(p*2.+aSeed.y*3.,uTime*.2)*.004*uStir;
  float along=dot(p.xy-uLine.xy,vec2(-uLine.w,uLine.z));
  float ragged=.1*sin(along*3.1+uTime*.13)+.055*sin(along*7.6-uTime*.09+1.7)+(aSeed.y-.5)*.32;
  float away=smoothstep(0.,1.15,dot(p.xy-uLine.xy,uLine.zw)+ragged)*step(.004,uBlow);
  float alive=1.,home=1.,leaving=0.,clock=uTime-aTail*uTail;
  if(away>0.){
    float period=3.5+5.5*aSeed.x,phase=fract(clock/period+aSeed.z*7.13);
    float stay=mix(.82,.06,away),gone=max(0.,(phase-stay)/(1.-stay)),g=gone*sqrt(gone);leaving=gone;
    float reach=uBlow*1.5*away*(.55+.9*aSeed.w);
    p.xy+=uLine.zw*reach*g;
    p+=field(p*1.7+vec3(aSeed.w*7.,aSeed.x*5.,aSeed.z*3.),clock*.3+phase*2.5)*g*reach*.3;
    p.z+=(aSeed.y-.5)*g*reach*.6;
    float shown=smoothstep(0.,.3,away)*step(.01,uBlow);
    alive=mix(1.,smoothstep(0.,.07,phase)*(1.-smoothstep(.3,1.,gone)),shown);
    home=mix(1.,(1.+.6*away*(1.-away)*(1.-min(1.,gone*6.)))*(1.-.6*away*away),shown);
  }
  float band=uScan.y*exp(-pow((p.z-uScan.x)/.02,2.));
  vec3 q=uRot*p;float persp=3./(3.-q.z);
  vec2 clip=vec2(q.x*uScaleX,q.y*uScaleY)*persp,push=vec2(0.);
  for(int k=0;k<6;k++){vec2 d=(clip-uBrush[k].xy)*vec2(uAspect,1.);vec2 w=uBrush[k].zw;push+=(w+vec2(-w.y,w.x)*(aSeed.z-.5)*1.3)*exp(-dot(d,d)*22.)*(.45+1.1*aSeed.x);}
  gl_Position=vec4(clip+push/vec2(uAspect,1.),0.,1.);
  gl_PointSize=uSize*persp*(1.+.7*band);
  vAlpha=alive*(1.-.3*sin(3.14159*t)*step(.01,uSpread));
  vShade=home*(.42+.58*mix(aFrom.w,aTo.w,t))*clamp(.82+.45*q.z,.45,1.25)*(.5+.7*aSeed.z)+band*2.4;
  if(uPass>.5){vAlpha*=.5*min(1.,leaving*5.)*(1.-smoothstep(.5,1.,leaving));vShade=max(vShade,.6);}
}`;
  const fragment = `precision mediump float;uniform vec3 uColor;uniform float uLight;varying float vAlpha;varying float vShade;
void main(){vec2 d=gl_PointCoord-.5;float edge=1.-smoothstep(.2,.25,dot(d,d));
if(uLight>.5)gl_FragColor=vec4(uColor,vAlpha*min(vShade,1.2)*.62*edge);else gl_FragColor=vec4(uColor*vShade,vAlpha*.5*edge);}`;
  const UNIFORMS = ['uTail', 'uPass', 'uScan', 'uMorph', 'uSpread', 'uDepth', 'uTime', 'uBlow', 'uBreath', 'uStir', 'uSize', 'uScaleX', 'uScaleY', 'uAspect', 'uLine', 'uBrush', 'uRot', 'uColor', 'uLight'];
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
      for (const name of ['aFrom', 'aTo', 'aSeed', 'aTail']) { buffers[name] = gl.createBuffer(); buffers['trail' + name] = gl.createBuffer(); attributes[name] = gl.getAttribLocation(program, name); }
      for (const name of UNIFORMS) uniforms[name] = gl.getUniformLocation(program, name === 'uBrush' ? 'uBrush[0]' : name);
      available = true;
    } catch (error) { available = false; console.warn('Sand Gather: static canvas fallback.', error); }
    finally { shaders.forEach(shader => gl.deleteShader(shader)); }
  }
  function upload(name, data) {
    if (!available || lost || !data) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[name]); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    // Trails draw every third grain as a short line: where it is, and where it was a moment ago.
    const pairs = Math.ceil(data.length / 12), trail = new Float32Array(pairs * 8);
    for (let k = 0; k < pairs; k++) { const piece = data.subarray(k * 12, k * 12 + 4); trail.set(piece, k * 8); trail.set(piece, k * 8 + 4); }
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers['trail' + name]); gl.bufferData(gl.ARRAY_BUFFER, trail, gl.STATIC_DRAW);
    if (name === 'aSeed') {
      const ends = new Float32Array(pairs * 2); for (let k = 0; k < pairs; k++) ends[k * 2 + 1] = 1;
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.trailaTail); gl.bufferData(gl.ARRAY_BUFFER, ends, gl.STATIC_DRAW);
    }
  }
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
    const flight = media.matches || !from ? 0 : .55 / config.kick + 1.7 / config.gather;
    lockTrackers(data, flight * .85);
    if (!from || media.matches) { from = to = data; index = target; upload('aFrom', from); upload('aTo', to); morph = 0; draw(); emit(); return; }
    to = data; upload('aFrom', from); upload('aTo', to);
    transition = { target, elapsed: 0, kick: .55 / config.kick, gather: 1.7 / config.gather };
    emit(); schedule();
  }
  // One slow breath every 5.6 s: a longer inhale (42 %) and an easier exhale, scaled by the float amount.
  function breath() {
    const phase = time / 5.6 % 1, wave = phase < .42 ? -Math.cos(Math.PI * phase / .42) : Math.cos(Math.PI * (phase - .42) / .58);
    return wave * .5 * config.float * life;
  }
  function rotation() {
    const sway = media.matches ? 0 : config.float * life;
    const y = yaw + .16 * sway * Math.sin(.23 * time), x = pitch + .05 * sway * Math.sin(.17 * time + 1), cy = Math.cos(y), sy = Math.sin(y), cx = Math.cos(x), sx = Math.sin(x);
    return [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy];
  }
  function screen(p, m) {
    const w = overlay.width / ratio, h = overlay.height / ratio, scale = FIT * zoom;
    const q = [0, 1, 2].map(k => m[k] * p[0] + m[k + 3] * p[1] + m[k + 6] * p[2]), persp = 3 / (3 - q[2]);
    return { x: (q[0] * scale * h / w * persp * .5 + .5) * w, y: (.5 - q[1] * scale * persp * .5) * h };
  }
  function place(i, b) {
    const s = i * 4, depth = config.depth;
    const lift = (d, j) => [d[j], d[j + 1], (d[j + 2] - .45) * depth * .9 + (seeds[s + 3] - .5) * .035 * depth];
    const a = lift(from, s), e = lift(to, s), t = Math.max(0, Math.min(1, morph * 1.3 - seeds[s] * .3)), u = 1 - t;
    const dir = [seeds[s + 1] - .5, seeds[s + 2] - .5, seeds[s + 3] - .5], length = Math.hypot(...dir) || 1, spread = transition ? (config.travel === 'melt' ? .08 : 1) : 0;
    const p = a.map((value, k) => { const mid = (value + e[k]) / 2, c = mid + (dir[k] / length * (.35 + seeds[s] * .9) + (k < 2 ? mid * .4 : 0)) * spread; return u * u * value + 2 * u * t * c + t * t * e[k]; });
    p[0] *= 1 + .011 * b; p[1] *= 1 + .011 * b; p[2] = p[2] * (1 + .1 * b) + .014 * b;
    return p;
  }
  const angleNormal = () => { const angle = config.angle * Math.PI / 180; return [Math.cos(angle), Math.sin(angle)]; };
  const awayFrom = (p, i) => {
    const [nx, ny] = angleNormal(), dx = p[0] - config.line, along = -ny * dx + nx * p[1];
    const ragged = .1 * Math.sin(along * 3.1 + time * .13) + .055 * Math.sin(along * 7.6 - time * .09 + 1.7) + (seeds[i * 4 + 1] - .5) * .32, v = Math.max(0, Math.min(1, (dx * nx + p[1] * ny + ragged) / 1.15));
    return v * v * (3 - 2 * v);
  };
  // The same life the shader gives a leaving grain, without its turbulence, so a rider stays on its grain.
  function blown(i, p) {
    const strength = media.matches ? 0 : life * config.blow, away = strength > .004 ? awayFrom(p, i) : 0;
    if (away <= 0) return { p, alpha: 1 };
    const s = i * 4, period = 3.5 + 5.5 * seeds[s], phase = ((time / period + seeds[s + 2] * 7.13) % 1 + 1) % 1, stay = .82 + (.06 - .82) * away;
    const gone = Math.max(0, (phase - stay) / (1 - stay)), g = gone * Math.sqrt(gone), reach = strength * 1.5 * away * (.55 + .9 * seeds[s + 3]), [nx, ny] = angleNormal();
    const smooth = (a, b, x) => { const v = Math.max(0, Math.min(1, (x - a) / (b - a))); return v * v * (3 - 2 * v); };
    return { p: [p[0] + nx * reach * g, p[1] + ny * reach * g, p[2] + (seeds[s + 1] - .5) * g * reach * .6], alpha: smooth(0, .07, phase) * (1 - smooth(.3, 1, gone)) };
  }
  function scanPlane() {
    if (!config.scan || media.matches || life <= 0) return null;
    const phase = time % SCAN / SCAN; if (phase >= .7) return null;
    const reach = .5 * config.depth + .06;
    return { z: reach - 2 * reach * phase / .7, strength: Math.pow(Math.sin(Math.PI * phase / .7), .6) * life };
  }
  function ride(tracker) {
    const s = tracker.i * 4, cycle = tracker.i < 0 ? null : Math.floor(time / (3.5 + 5.5 * seeds[s]) + seeds[s + 2] * 7.13);
    if (tracker.i >= 0 && cycle === tracker.cycle) return;
    const rand = random(Math.floor(time * 997) + tracker.id * 131), n = config.count;
    let pick = Math.floor(rand() * n);
    for (let tries = 0; tries < 240; tries++) { const j = Math.floor(rand() * n); if (awayFrom([to[j * 4], to[j * 4 + 1]], j) > .35) { pick = j; break; } }
    tracker.i = pick; tracker.cycle = Math.floor(time / (3.5 + 5.5 * seeds[pick * 4]) + seeds[pick * 4 + 2] * 7.13);
  }
  function drawMarks(m, b) {
    const w = overlay.width / ratio, h = overlay.height / ratio, light = config.theme === 'light', cover = root.dataset.cover === 'true';
    ink.setTransform(ratio, 0, 0, ratio, 0, 0); ink.clearRect(0, 0, w, h);
    if (!from) return;
    if (!available) {
      ink.fillStyle = light ? '#1b1d22' : config.color;
      for (let i = 0; i < config.count; i += 3) { const p = screen(place(i, b), m); ink.fillRect(p.x, p.y, 1, 1); }
    }
    const tone = light ? '16,16,18,' : '255,255,255,', weight = light ? .75 : 1, sign = v => (v < 0 ? '−' : '+') + Math.abs(v).toFixed(2);
    const stroke = (alpha, path) => { ink.strokeStyle = 'rgba(' + tone + alpha.toFixed(3) + ')'; ink.lineWidth = 1; ink.beginPath(); path(); ink.stroke(); };
    const text = (alpha, label, x, y) => { ink.fillStyle = 'rgba(' + tone + alpha.toFixed(3) + ')'; ink.fillText(label, x, y); };
    ink.font = '500 9px Cousine, ui-monospace, Menlo, monospace';
    const marks = [];
    if (config.tracking || config.links) for (const tracker of trackers) {
      if (tracker.ride) ride(tracker);
      if (tracker.i < 0 || tracker.i >= config.count) continue;
      const moved = tracker.ride ? blown(tracker.i, place(tracker.i, b)) : { p: place(tracker.i, b), alpha: 1 }, target = screen(moved.p, m);
      if (tracker.sx == null) { tracker.sx = tracker.hx = target.x; tracker.sy = tracker.hy = target.y; }
      const locked = time >= tracker.lockAt || media.matches;
      if (locked) { const k = Math.min(1, 16 * step); tracker.sx += (target.x - tracker.sx) * k; tracker.sy += (target.y - tracker.sy) * k; }
      else {
        if (time >= tracker.hopAt) { tracker.hopAt = time + .06 + .13 * Math.random(); tracker.hx = tracker.sx + 110 * (Math.random() - .5); tracker.hy = tracker.sy + 110 * (Math.random() - .5); }
        const k = Math.min(1, 11 * step); tracker.sx += (tracker.hx - tracker.sx) * k; tracker.sy += (tracker.hy - tracker.sy) * k;
      }
      marks.push({ tracker, x: tracker.sx, y: tracker.sy, p: moved.p, alpha: moved.alpha, locked, since: time - tracker.lockAt });
    }
    if (config.links) {
      const reach = config.density === 'dense' ? .46 : 1.05;
      marks.forEach((a, k) => marks.slice(k + 1).forEach(c => {
        if (!a.locked || !c.locked) return;
        const d = Math.hypot(a.p[0] - c.p[0], a.p[1] - c.p[1], a.p[2] - c.p[2]);
        if (d <= reach) stroke(.6 * (1 - d / reach) * Math.min(a.alpha, c.alpha) * weight, () => { ink.moveTo(a.x, a.y); ink.lineTo(c.x, c.y); });
      }));
      if (!config.tracking) { ink.fillStyle = 'rgba(' + tone + '.7)'; marks.forEach(mark => { if (mark.locked) ink.fillRect(mark.x - 1, mark.y - 1, 2, 2); }); }
    }
    if (config.tracking) for (const mark of marks) {
      const flash = mark.since >= 0 && mark.since < .25 ? 1 + 1.6 * (1 - mark.since / .25) : 1;
      const r = Math.max(9, Math.min(21, 10 + 11 * (mark.p[2] / Math.max(.2, config.depth) + .5))) * (config.density === 'dense' ? .72 : 1) * (cover ? .7 : 1) * flash, arm = .42 * r;
      const alpha = (mark.locked ? .8 * mark.alpha : .3 + .25 * Math.sin(40 * time + mark.tracker.id)) * weight;
      if (alpha < .02) continue;
      stroke(alpha, () => {
        for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const x = Math.round(mark.x + dx * r) + .5, y = Math.round(mark.y + dy * r) + .5; ink.moveTo(x - dx * arm, y); ink.lineTo(x, y); ink.lineTo(x, y - dy * arm); }
        ink.moveTo(mark.x - 2.5, mark.y); ink.lineTo(mark.x + 2.5, mark.y); ink.moveTo(mark.x, mark.y - 2.5); ink.lineTo(mark.x, mark.y + 2.5);
      });
      if (cover) continue;
      const id = String(mark.tracker.id).padStart(2, '0'), label = !mark.locked ? id + '  寻找' : config.density === 'dense' ? id + '  ' + sign(mark.p[2]) : id + '  ' + mark.p.map(sign).join(' ');
      text(alpha, label, mark.x + r + 6, mark.y - r + 7);
    }
    // The ruler: a ticked square in the picture plane, turning and zooming with the cloud, with four readouts at its corners.
    if (config.marks && !cover) {
      const line = (x1, y1, x2, y2) => { const a = screen([x1, y1, 0], m), c = screen([x2, y2, 0], m); ink.moveTo(a.x, a.y); ink.lineTo(c.x, c.y); };
      stroke(.11 * weight, () => {
        for (let k = 0; k <= 40; k++) {
          const v = k / 20 - 1, tick = k % 10 === 0 ? .07 : k % 5 === 0 ? .045 : .022;
          line(v, FRAME, v, FRAME + tick); line(v, -FRAME, v, -FRAME - tick); line(-FRAME, v, -FRAME - tick, v); line(FRAME, v, FRAME + tick, v);
        }
        for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { line(dx * (FRAME - .06), dy * FRAME, dx * (FRAME + .06), dy * FRAME); line(dx * FRAME, dy * (FRAME - .06), dx * FRAME, dy * (FRAME + .06)); }
      });
      const list = active(), shown = transition ? transition.target : index, plane = scanPlane();
      const corner = (x, y, label, right) => { const at = screen([x, y, 0], m); ink.textAlign = right ? 'right' : 'left'; text(.19 * weight, label, at.x, at.y); };
      corner(-FRAME, FRAME + .14, String(shown + 1).padStart(2, '0') + ' / ' + String(list.length).padStart(2, '0') + '   ' + (NAMES[list[shown]] || ''));
      corner(FRAME, FRAME + .14, '吹散 ' + Math.round(config.blow * 100), true);
      corner(-FRAME, -FRAME - .17, config.count.toLocaleString('en-US') + ' 点');
      corner(FRAME, -FRAME - .17, plane ? '扫描 Z ' + sign(plane.z) : '', true);
      ink.textAlign = 'left';
    }
  }
  function brushes() {
    const out = new Float32Array(24);
    wake.forEach((mark, k) => { const age = time - mark.t, weight = age < 0 ? 0 : (1 - Math.exp(-age / .05)) * Math.exp(-age / .75); out.set([mark.x, mark.y, mark.dx * weight, mark.dy * weight], k * 4); });
    return out;
  }
  function draw() {
    if (destroyed || lost) return;
    root.dataset.theme = config.theme;
    const m = rotation(), b = media.matches ? 0 : breath(), light = config.theme === 'light';
    if (available && program) {
      const w = canvas.width, h = canvas.height;
      gl.viewport(0, 0, w, h); if (light) gl.clearColor(1, 1, 1, 1); else gl.clearColor(.02, .02, .022, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      if (from) {
        gl.useProgram(program); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, light ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE);
        for (const name of ['aFrom', 'aTo', 'aSeed']) { gl.bindBuffer(gl.ARRAY_BUFFER, buffers[name]); gl.enableVertexAttribArray(attributes[name]); gl.vertexAttribPointer(attributes[name], 4, gl.FLOAT, false, 0, 0); }
        const rgb = config.color.match(/[a-f\d]{2}/gi).map(value => parseInt(value, 16) / 255), bright = rgb[0] * .3 + rgb[1] * .59 + rgb[2] * .11 > .55;
        const angle = config.angle * Math.PI / 180, still = media.matches ? 0 : life;
        gl.uniform3fv(uniforms.uColor, light && bright ? [.1, .11, .13] : rgb); gl.uniform1f(uniforms.uLight, light ? 1 : 0);
        gl.uniform1f(uniforms.uMorph, morph); gl.uniform1f(uniforms.uSpread, transition ? (config.travel === 'melt' ? .08 : 1) : 0);
        gl.uniform1f(uniforms.uDepth, config.depth); gl.uniform1f(uniforms.uTime, time); gl.uniform1f(uniforms.uBlow, still * config.blow);
        gl.uniform1f(uniforms.uBreath, b); gl.uniform1f(uniforms.uStir, still * config.float);
        gl.uniform4f(uniforms.uLine, config.line, 0, Math.cos(angle), Math.sin(angle)); gl.uniform4fv(uniforms.uBrush, brushes());
        gl.uniform1f(uniforms.uSize, config.size * 1.35 * ratio); gl.uniform1f(uniforms.uAspect, w / h);
        gl.uniform1f(uniforms.uScaleX, FIT * zoom * h / w); gl.uniform1f(uniforms.uScaleY, FIT * zoom); gl.uniformMatrix3fv(uniforms.uRot, false, m);
        const plane = scanPlane(); gl.uniform2f(uniforms.uScan, plane ? plane.z : 0, plane ? plane.strength : 0); gl.uniform1f(uniforms.uTail, TAIL);
        gl.uniform1f(uniforms.uPass, 0); gl.disableVertexAttribArray(attributes.aTail); gl.vertexAttrib1f(attributes.aTail, 0);
        gl.drawArrays(gl.POINTS, 0, config.count);
        if (config.trails && still * config.blow > .004) {
          for (const name of ['aFrom', 'aTo', 'aSeed', 'aTail']) { gl.bindBuffer(gl.ARRAY_BUFFER, buffers['trail' + name]); gl.enableVertexAttribArray(attributes[name]); gl.vertexAttribPointer(attributes[name], name === 'aTail' ? 1 : 4, gl.FLOAT, false, 0, 0); }
          gl.uniform1f(uniforms.uPass, 1); gl.drawArrays(gl.LINES, 0, Math.ceil(config.count / 3) * 2);
          gl.disableVertexAttribArray(attributes.aTail);
        }
      }
    }
    drawMarks(m, b);
  }
  const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  // The detail page floats on its own; a cover rests until a real pointer is over it.
  const alive = () => !media.matches && (hovering || root.dataset.cover !== 'true');
  const running = () => !destroyed && !lost && !document.hidden && visible && !paused;
  function busy() {
    return Boolean(transition || drag || alive() || (!media.matches && life > .002) || Math.abs(yaw) + Math.abs(pitch) > .001 || Math.abs(zoomTarget - zoom) > .001 || wake.some(mark => time - mark.t < 3));
  }
  function tick(now) {
    frame = 0;
    if (!running()) return;
    const dt = Math.min((now - previous) / 1000, .05); previous = now; step = dt;
    if (!media.matches) {
      life += ((alive() ? 1 : 0) - life) * (1 - Math.exp(-dt * 2.4));
      if (life > .002 || alive() || transition || wake.length) time += dt;
      if (!alive() && life <= .002) life = 0;
      zoom += (zoomTarget - zoom) * (1 - Math.exp(-dt * 9)); if (Math.abs(zoomTarget - zoom) <= .001) zoom = zoomTarget;
      if (!drag) { const k = Math.exp(-dt * 3.5); yaw *= k; pitch *= k; if (Math.abs(yaw) + Math.abs(pitch) <= .001) yaw = pitch = 0; }
      wake = wake.filter(mark => time - mark.t < 3);
    } else { life = 0; zoom = zoomTarget; wake = []; if (!drag) yaw = pitch = 0; }
    if (transition) {
      transition.elapsed += dt; const { elapsed, kick, gather } = transition;
      morph = elapsed < kick ? .42 * (1 - Math.pow(1 - elapsed / kick, 3)) : .42 + .58 * ease(Math.min(1, (elapsed - kick) / gather));
      if (elapsed >= kick + gather) finish(false), emit();
    }
    draw(); step = 1;
    if (busy()) frame = requestAnimationFrame(tick);
  }
  function schedule() { if (!frame && running() && busy()) { previous = performance.now(); frame = requestAnimationFrame(tick); } }
  function stop() { cancelAnimationFrame(frame); frame = 0; }
  function emit() { const list = active(); root.dispatchEvent(new CustomEvent('gatherstate', { detail: { index: transition ? transition.target : index, total: list.length, key: list[transition ? transition.target : index], moving: Boolean(transition) } })); }
  // Ends what the hand started; the detail page then floats on, a cover settles to its still picture.
  function clear() {
    hovering = false; drag = null; yaw = pitch = 0; wake = []; pointer = null; stop(); finish(false);
    if (root.dataset.cover === 'true' || media.matches) { life = 0; time = 0; }
    draw(); emit(); schedule();
  }
  function resize() {
    if (destroyed) return;
    ratio = Math.min(devicePixelRatio || 1, 2);
    const width = Math.max(1, root.clientWidth || 600), height = Math.max(1, root.clientHeight || width * .6);
    canvas.width = overlay.width = Math.round(width * ratio); canvas.height = overlay.height = Math.round(height * ratio); draw();
  }
  // A moving mouse drops wake marks: where it passed, in clip space, and which way and how fast.
  function stir(event) {
    if (event.pointerType !== 'mouse' || media.matches) return;
    const box = root.getBoundingClientRect?.(); if (!box?.width) return;
    const x = (event.clientX - box.left) / box.width * 2 - 1, y = 1 - (event.clientY - box.top) / box.height * 2, now = performance.now() / 1000, aspect = box.width / box.height;
    const last = pointer; pointer = { x, y, now };
    if (!last || now - last.now > .2 || now <= last.now) return;
    const vx = (x - last.x) * aspect / (now - last.now), vy = (y - last.y) / (now - last.now), speed = Math.hypot(vx, vy), mark = wake[wake.length - 1];
    if (speed < .12 || (mark && Math.hypot((x - mark.x) * aspect, y - mark.y) < .05)) return;
    const push = Math.min(.07, speed * .012);
    wake.push({ x, y, dx: vx / speed * push, dy: vy / speed * push, t: time }); if (wake.length > 6) wake.shift();
    schedule();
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
  on(root, 'pointerenter', event => { if (event.pointerType === 'touch') return; hovering = true; pointer = null; schedule(); });
  on(root, 'pointermove', event => {
    stir(event);
    if (drag && drag.id === event.pointerId) {
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (Math.hypot(dx, dy) > 5) drag.moved = true;
      if (drag.moved) { yaw = Math.max(-1.2, Math.min(1.2, drag.yaw + dx * .008)); pitch = Math.max(-.8, Math.min(.8, drag.pitch + dy * .006)); if (media.matches) draw(); }
    }
  });
  on(root, 'pointerdown', event => { if (event.button > 0) return; drag = { id: event.pointerId, x: event.clientX, y: event.clientY, yaw, pitch, moved: false }; root.setPointerCapture?.(event.pointerId); schedule(); });
  on(root, 'pointerup', event => { if (!drag || drag.id !== event.pointerId) return; const moved = drag.moved; drag = null; if (!moved) next(); else schedule(); if (media.matches) { yaw = pitch = 0; draw(); } });
  // The wheel zooms the cloud between 0.6× and 3×; at either limit it lets the page scroll on.
  on(root, 'wheel', event => {
    if (root.dataset.cover === 'true' || event.ctrlKey) return;
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1);
    const target = Math.max(.6, Math.min(3, zoomTarget * Math.exp(-Math.max(-240, Math.min(240, delta)) * .0015)));
    if (Math.abs(target - zoomTarget) < .0005) return;
    event.preventDefault(); zoomTarget = target;
    if (media.matches) { zoom = zoomTarget; draw(); } else schedule();
  }, { passive: false });
  on(root, 'pointerleave', () => { hovering = false; pointer = null; if (root.dataset.cover === 'true') clear(); else schedule(); });
  on(root, 'pointercancel', clear);
  on(root, 'keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); if (!event.repeat) next(); } });
  on(window, 'blur', () => { paused = true; clear(); }); on(window, 'focus', () => { paused = false; schedule(); });
  on(window, 'pagehide', () => { paused = true; clear(); }); on(window, 'pageshow', () => { paused = false; schedule(); });
  on(document, 'visibilitychange', () => { if (document.hidden) clear(); else schedule(); });
  on(media, 'change', clear);
  on(canvas, 'webglcontextlost', event => { event.preventDefault(); lost = true; stop(); });
  on(canvas, 'webglcontextrestored', () => { if (!destroyed) { lost = false; buffers = {}; initialize(); upload('aSeed', seeds); upload('aFrom', from); upload('aTo', to); draw(); schedule(); } });
  if (gl) initialize();
  load('logo'); load('photo'); resize(); rebuild();
  const observer = new ResizeObserver(resize); observer.observe(root);
  // Off-screen or hidden (the code tab) stops the frames; the float picks up again when it is seen.
  const sight = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => { visible = entries[entries.length - 1].isIntersecting; if (visible) schedule(); else stop(); }) : null;
  sight?.observe(root); schedule();
  document.fonts?.ready.then(() => { if (!destroyed) { rasters.delete('wordmark'); rasters.delete('logo'); if (!transition) rebuild(); } });
  const api = {
    getConfig: () => ({ ...config, pictures: [...config.pictures] }), getZoom: () => zoomTarget, next: () => next(), clear,
    // Jumps to a picture in the active sequence without the scatter, for parameter-driven changes.
    show(target) { if (destroyed) return; finish(false); const list = active(); index = Math.max(0, Math.min(list.length - 1, Math.round(Number(target)) || 0)); rebuild(); },
    update(values) {
      if (destroyed) return;
      const old = config; config = normalize({ ...config, ...values });
      const changed = key => JSON.stringify(old[key]) !== JSON.stringify(config[key]);
      if (changed('text')) rasters.delete('wordmark');
      if (changed('invert')) { rasters.delete('logo'); rasters.delete('photo'); }
      for (const key of ['logo', 'photo']) if (changed(key)) { rasters.delete(key); load(key); }
      if (['pictures', 'logo', 'photo', 'text', 'invert', 'count', 'travel'].some(changed)) rebuild(); else { if (changed('density')) lockTrackers(to); draw(); }
      schedule();
    },
    reset() { const theme = config.theme; stop(); transition = null; index = 0; zoom = zoomTarget = 1; api.update({ ...defaults, logo: initial.logo || '', photo: initial.photo || '', theme }); clear(); },
    destroy() {
      if (destroyed) return; destroyed = true; stop(); events.abort(); observer.disconnect(); sight?.disconnect();
      for (const record of Object.values(images)) record.image.onload = record.image.onerror = null;
      if (gl && !lost && program) { Object.values(buffers).forEach(buffer => gl.deleteBuffer(buffer)); gl.deleteProgram(program); }
      if (root.libraryComponent === api) delete root.libraryComponent;
    }
  };
  root.libraryComponent = api; return api;
}
