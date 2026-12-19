/* ASCII media renderer shared by preview, cover and delivery. Self-contained: no outer references. */
window.mountAsciiMedia = function mountAsciiMedia(root, initial = {}) {
  const defaults = { source: '', video: '', style: 'dither', characters: ' .:-=+*#%@', cell: 6, fit: 'subject', zoom: 1, offsetX: 0, offsetY: 0, auto: true, polarity: 'auto', bgRemoval: .1, gain: 1.5, intro: true, scan: true, loop: false, speed: 1, play: true, interactive: true, radius: 90, ink: '#4c4d76', glow: '#ffffff', background: '#18181c' };
  root.libraryComponent?.destroy?.();
  const config = { ...defaults, ...initial, source: '', video: '' };
  const canvas = root.querySelector('canvas') || root.appendChild(document.createElement('canvas'));
  const ctx = canvas.getContext('2d');
  const atlas = document.createElement('canvas'), atlasCtx = atlas.getContext('2d', { willReadFrequently: true });
  const sampler = document.createElement('canvas'), samplerCtx = sampler.getContext('2d', { willReadFrequently: true });
  const THUMB = 64, RING = 3;
  const thumb = document.createElement('canvas'); thumb.width = thumb.height = THUMB;
  const thumbCtx = thumb.getContext('2d', { willReadFrequently: true });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const on = (node, type, fn) => node.addEventListener(type, fn, { signal: events.signal });
  let width = 1, height = 1, dpr = 1, cols = 0, rows = 0, cellW = 0, cellH = 0, tileW = 1, tileH = 1, levels = 1;
  let tone = new Float32Array(0), stir = new Float32Array(0);
  let still = null, film = null, stillVersion = 0, filmVersion = 0, filmTime = -1;
  let dirty = true, stirring = false, frame = 0, last = 0, frames = 0, inked = 0, visible = true, destroyed = false, motion = '';
  let lastX = null, lastY = null, fallback = false;
  // The sequence runs on its own clock in seconds; -1 is the finished picture at rest.
  // Dots lie scattered, gather into the picture, a light line sweeps down it, the whole flashes, and a bright ring spreads.
  const GATHER = .55, GATHERED = 2.05, SCAN = 2.6, SWEEP = 1.35, FLASH = 4.2, RIPPLE = 5.15, END = 5.95, CYCLE = 6.05;
  let clock = -1, closing = false, dim = 1;
  // Ordered 8×8 thresholds: tone becomes the density of equal dots.
  const bayer = new Float32Array(64);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    let v = 0;
    for (let bit = 0; bit < 3; bit++) v |= (((x ^ y) >> bit & 1) << 1 | (y >> bit & 1)) << 2 * (2 - bit);
    bayer[y * 8 + x] = (v + .5) / 64;
  }
  // Tone model of the current picture: background colours, their spread, and how far the subject strays from them.
  const model = { ready: false, masked: false, lo: 0, hi: 1, mean: .5, backLight: .5, clusters: [], spread: 0, span: .3, bare: false, box: null };
  const linear = new Float32Array(256);
  for (let i = 0; i < 256; i++) { const v = i / 255; linear[i] = v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }

  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  // sRGB bytes to OKLab, written into `out` at `at`; chroma is widened so hue separates as readily as lightness.
  function lab(r, g, b, out, at) {
    r = linear[r]; g = linear[g]; b = linear[b];
    const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
    out[at] = .2104542553 * l + .793617785 * m - .0040720468 * s;
    out[at + 1] = 1.5 * (1.9779984951 * l - 2.428592205 * m + .4505937099 * s);
    out[at + 2] = 1.5 * (.0259040371 * l + .7827717662 * m - .808675766 * s);
  }
  // Distance to the nearest background colour; `pick` receives that colour's lightness.
  function away(L, A, B, pick) {
    let best = Infinity, light = 0;
    for (const c of model.clusters) {
      const d = (L - c[0]) * (L - c[0]) + (A - c[1]) * (A - c[1]) + (B - c[2]) * (B - c[2]);
      if (d < best) { best = d; light = c[0]; }
    }
    if (pick) pick.light = light;
    return Math.sqrt(best);
  }
  const foreign = url => /^https?:/i.test(url) && new URL(url, location.href).origin !== location.origin;
  function fail(message) { if (message) root.dataset.error = message; else delete root.dataset.error; }
  function setMotion() {
    const next = destroyed ? 'destroyed' : stirring ? 'active' : playing() || running() ? 'playing' : 'idle';
    if (next !== motion) root.dataset.motion = motion = next;
  }

  // Measure the whole picture on a 64px thumbnail. `blend` < 1 eases video frames toward the new reading.
  function analyse(node, blend) {
    let data;
    try {
      thumbCtx.clearRect(0, 0, THUMB, THUMB); thumbCtx.drawImage(node, 0, 0, THUMB, THUMB);
      data = thumbCtx.getImageData(0, 0, THUMB, THUMB).data;
    } catch { fail('无法读取这个媒体的像素：跨域资源需要允许 CORS'); return; }
    const total = THUMB * THUMB, colour = new Float32Array(total * 3), solid = new Uint8Array(total), hist = new Uint32Array(256);
    const ring = [], weight = [];
    let count = 0, sum = 0;
    for (let i = 0; i < total; i++) {
      const p = i * 4;
      if (data[p + 3] < 128) continue;
      lab(data[p], data[p + 1], data[p + 2], colour, i * 3);
      const L = colour[i * 3]; solid[i] = 1; hist[Math.min(255, Math.max(0, L * 255 | 0))]++; count++; sum += L;
      const x = i % THUMB, y = i / THUMB | 0;
      if (x < RING || y < RING || x >= THUMB - RING || y >= THUMB - RING) {
        // Subjects usually stand on the bottom edge, so it counts for less when voting on the background.
        ring.push(i); weight.push(y >= THUMB - RING && x >= RING && x < THUMB - RING ? .35 : 1);
      }
    }
    if (!count) return;
    const percentile = q => { let seen = 0; for (let i = 0; i < 256; i++) { seen += hist[i]; if (seen >= count * q) return i / 255; } return 1; };
    const next = { masked: count < total * .95, lo: percentile(.02), hi: percentile(.98), mean: sum / count, backLight: sum / count, clusters: [], spread: 0, span: .3, bare: false, box: null };
    const apart = new Float32Array(total);
    if (!next.masked && ring.length >= 16) {
      // Group the border into four colours; a group holding under 15% of it is taken for a subject cut by the edge.
      const K = 4, centres = [], owner = new Uint8Array(ring.length);
      const gap = (i, c) => { const p = i * 3, dl = colour[p] - c[0], da = colour[p + 1] - c[1], db = colour[p + 2] - c[2]; return dl * dl + da * da + db * db; };
      centres.push([colour[ring[0] * 3], colour[ring[0] * 3 + 1], colour[ring[0] * 3 + 2]]);
      while (centres.length < K) {
        let far = 0, at = 0;
        ring.forEach((i, n) => { let near = Infinity; for (const c of centres) near = Math.min(near, gap(i, c)); if (near > far) { far = near; at = n; } });
        centres.push([colour[ring[at] * 3], colour[ring[at] * 3 + 1], colour[ring[at] * 3 + 2]]);
      }
      const share = new Float32Array(K);
      for (let pass = 0; pass < 6; pass++) {
        const acc = centres.map(() => [0, 0, 0, 0]);
        ring.forEach((i, n) => {
          let near = Infinity, at = 0;
          centres.forEach((c, k) => { const d = gap(i, c); if (d < near) { near = d; at = k; } });
          owner[n] = at; const w = weight[n], p = i * 3, a = acc[at];
          a[0] += colour[p] * w; a[1] += colour[p + 1] * w; a[2] += colour[p + 2] * w; a[3] += w;
        });
        acc.forEach((a, k) => { share[k] = a[3]; if (a[3]) centres[k] = [a[0] / a[3], a[1] / a[3], a[2] / a[3]]; });
      }
      const all = share.reduce((a, b) => a + b, 0), index = centres.map((c, k) => k);
      let large = index.filter(k => share[k] >= all * .15);
      if (!large.length) large = [share.indexOf(Math.max(...share))];
      // A small group lying between two large ones belongs to a gradient, not to a subject.
      const offLine = (p, a, b) => {
        const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ap = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
        const u = clamp((ap[0] * ab[0] + ap[1] * ab[1] + ap[2] * ab[2]) / (ab[0] * ab[0] + ab[1] * ab[1] + ab[2] * ab[2] || 1));
        return Math.hypot(ap[0] - ab[0] * u, ap[1] - ab[1] * u, ap[2] - ab[2] * u);
      };
      const kept = index.filter(k => large.includes(k) || share[k] > 0 && large.some((i, n) => large.slice(n + 1).some(j => offLine(centres[k], centres[i], centres[j]) < .05)));
      // The background itself is the fine palette of the border pixels that remain, so gradients stay continuous.
      const bins = new Map(), Q = .045; let mass = 0;
      ring.forEach((i, n) => {
        if (!kept.includes(owner[n])) return;
        const p = i * 3, w = weight[n], key = Math.round(colour[p] / Q) + ',' + Math.round(colour[p + 1] / Q) + ',' + Math.round(colour[p + 2] / Q);
        let bin = bins.get(key); if (!bin) bins.set(key, bin = [0, 0, 0, 0]);
        bin[0] += colour[p] * w; bin[1] += colour[p + 1] * w; bin[2] += colour[p + 2] * w; bin[3] += w; mass += w;
      });
      next.clusters = [...bins.values()].filter(bin => bin[3] >= mass * .004).sort((a, b) => b[3] - a[3]).slice(0, 48).map(bin => [bin[0] / bin[3], bin[1] / bin[3], bin[2] / bin[3]]);
      if (!next.clusters.length) next.clusters = kept.map(k => centres[k]);
      next.backLight = kept.reduce((a, k) => a + centres[k][0] * share[k], 0) / kept.reduce((a, k) => a + share[k], 0);
      const previous = model.clusters; model.clusters = next.clusters;
      // Spread: how far the background's own pixels sit from its colours. Span: how far the subject reaches.
      const own = Float32Array.from(ring.filter((i, n) => kept.includes(owner[n])), i => away(colour[i * 3], colour[i * 3 + 1], colour[i * 3 + 2]));
      own.sort(); next.spread = own.length ? own[Math.floor((own.length - 1) * .9)] : 0;
      const reach = new Float32Array(count); let n = 0;
      for (let i = 0; i < total; i++) if (solid[i]) reach[n++] = apart[i] = away(colour[i * 3], colour[i * 3 + 1], colour[i * 3 + 2]);
      reach.sort(); next.span = reach[Math.floor((count - 1) * .99)];
      model.clusters = previous;
    }
    // Where the subject stands, in fractions of the picture; rows and columns holding under an eighth of the fullest one (a thin stem, stray pixels) do not count.
    if (next.masked || next.clusters.length) {
      const cut = next.spread + .016, far = Math.max(.05, next.span - cut), firm = next.spread + .08 + .3 * Math.max(.05, next.span - next.spread - .08), inside = i => next.masked ? solid[i] : apart[i] > cut + far * .08;
      const across = new Uint8Array(THUMB), down = new Uint8Array(THUMB); let strong = 0;
      for (let i = 0; i < total; i++) { if (inside(i)) { across[i % THUMB]++; down[i / THUMB | 0]++; } if (next.masked || apart[i] >= firm) strong++; }
      const edge = list => { const least = Math.max(2, Math.max(...list) * .125); let a = 0, b = THUMB - 1; while (a < b && list[a] < least) a++; while (b > a && list[b] < least) b--; return [a / THUMB, (b + 1) / THUMB]; };
      const [x0, x1] = edge(across), [y0, y1] = edge(down);
      // A border that already holds every colour leaves no subject to separate.
      next.bare = strong < count * .015;
      if (!next.bare && x1 - x0 > .03 && y1 - y0 > .03) next.box = [x0, y0, x1, y1];
    }
    if (!model.ready || blend >= 1 || next.masked !== model.masked) Object.assign(model, next, { ready: true });
    else {
      for (const key of ['lo', 'hi', 'mean', 'backLight', 'spread', 'span']) model[key] += (next[key] - model[key]) * blend;
      model.clusters = next.clusters;
    }
    fail('');
  }
  // Which tones become glyphs: everything unlike the background, or only its darker / lighter side.
  function polarity() {
    if (config.polarity !== 'auto') return config.polarity;
    if (model.masked) return model.mean < .55 ? 'dark' : 'light';
    return config.auto && model.clusters.length && !fallback ? 'both' : model.backLight > .5 ? 'dark' : 'light';
  }

  function media() { return film ? { node: film, width: film.videoWidth, height: film.videoHeight } : still ? { node: still.mips[0], width: still.width, height: still.height } : null; }
  function placement(m) {
    let scale = (config.fit === 'cover' ? Math.max : Math.min)(width / m.width, height / m.height), cx = .5, cy = .5;
    // Frame the subject of a still instead of the whole picture. A video keeps its full frame: its subject moves.
    if (config.fit === 'subject' && !film && model.box && (config.auto || model.masked)) {
      const [x0, y0, x1, y1] = model.box;
      scale = clamp(Math.min(width * .94 / (m.width * (x1 - x0)), height * .94 / (m.height * (y1 - y0))), scale, scale * 3);
      cx = (x0 + x1) / 2; cy = (y0 + y1) / 2;
    }
    scale *= config.zoom;
    const w = m.width * scale, h = m.height * scale;
    return [width / 2 - w * cx + config.offsetX * width / 2, height / 2 - h * cy + config.offsetY * height / 2, w, h];
  }
  // Average the picture over every cell: each cell reads a block of supersampled pixels, never a single point.
  function sample() {
    dirty = false; tone.fill(0);
    const m = media();
    if (!m || !m.width || !m.height || !model.ready) return;
    const S = cols * rows > 30000 ? 2 : 3, sw = cols * S, sh = rows * S;
    if (sampler.width !== sw || sampler.height !== sh) { sampler.width = sw; sampler.height = sh; }
    const [x, y, w, h] = placement(m);
    let node = m.node;
    if (!film) {
      // Use the smallest prefiltered copy that still covers the sampling grid.
      const need = w * S / cellW;
      for (const mip of still.mips) { if (mip.width < need) break; node = mip; }
    }
    let data;
    try {
      samplerCtx.setTransform(1, 0, 0, 1, 0, 0); samplerCtx.clearRect(0, 0, sw, sh);
      samplerCtx.setTransform(S / cellW, 0, 0, S / cellH, 0, 0);
      samplerCtx.imageSmoothingEnabled = true; samplerCtx.imageSmoothingQuality = 'high';
      samplerCtx.drawImage(node, x, y, w, h);
      data = samplerCtx.getImageData(0, 0, sw, sh).data;
    } catch { fail('无法读取这个媒体的像素：跨域资源需要允许 CORS'); return; }
    const range = Math.max(.08, model.hi - model.lo), flat = model.masked && model.hi - model.lo < .1;
    const floor = model.masked ? .4 : 0, area = S * S, cell = new Float32Array(3), near = { light: 0 };
    const fill = separate => {
      const side = polarity();
      const cut = model.masked ? 0 : separate ? model.spread + config.bgRemoval * .16 : config.bgRemoval * .4;
      const reach = Math.max(.05, model.span - cut);
      for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
        let r = 0, g = 0, b = 0, alpha = 0;
        for (let j = 0; j < S; j++) {
          let p = ((row * S + j) * sw + col * S) * 4;
          for (let i = 0; i < S; i++, p += 4) { const a = data[p + 3]; r += data[p] * a; g += data[p + 1] * a; b += data[p + 2] * a; alpha += a; }
        }
        if (alpha < area * 5) continue;
        lab(Math.round(r / alpha), Math.round(g / alpha), Math.round(b / alpha), cell, 0);
        let t;
        if (separate) {
          const distance = away(cell[0], cell[1], cell[2], near);
          t = side === 'dark' && cell[0] >= near.light || side === 'light' && cell[0] <= near.light ? 0 : clamp((distance - cut) / reach);
        } else {
          const raw = flat ? 1 : clamp((side === 'dark' ? model.hi - cell[0] : cell[0] - model.lo) / range);
          t = clamp((raw - cut) / (1 - cut));
        }
        tone[row * cols + col] = alpha / (area * 255) * clamp((floor + (1 - floor) * t) * (t > 0 || floor ? config.gain : 0));
      }
    };
    const separate = config.auto && !model.masked && model.clusters.length > 0;
    // A still whose border already holds every colour has no background to remove: map it by lightness instead.
    fallback = separate && !film && model.bare;
    fill(separate && !fallback);
  }

  const ease = v => v < .5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
  function running() { return clock >= 0; }
  function finish() { clock = -1; closing = false; dim = 1; }
  function start(from = 0) {
    if (destroyed || reduced.matches || !media()) { finish(); return false; }
    calm(); finish(); clock = from; render(); kick();
    return true;
  }
  function advance(dt) {
    if (closing) {
      // Asked to stop: hurry the dots home, or let the light fade.
      if (clock < GATHERED) { clock += dt * 2.5 * Math.max(1, config.speed); if (clock >= GATHERED) finish(); }
      else { dim *= Math.exp(-dt / .12); if (dim < .03) finish(); }
      return;
    }
    clock += dt * config.speed;
    if (config.scan && config.loop) { if (clock >= SCAN + CYCLE) clock -= CYCLE; }
    else if (clock >= (config.scan ? END : GATHERED)) finish();
  }
  // The subject's rectangle on screen, which the light follows.
  function target() {
    const [x, y, w, h] = placement(media()), [x0, y0, x1, y1] = !film && !fallback && model.box || [0, 0, 1, 1];
    return [clamp(x + w * x0, 0, width), clamp(y + h * y0, 0, height), clamp(x + w * x1, 0, width), clamp(y + h * y1, 0, height)];
  }
  // Everything that glows at this moment, in CSS pixels.
  function light() {
    if (clock < SCAN || !config.scan || !media()) return null;
    const [x0, y0, x1, y1] = target(), out = { x0, x1, line: -1, power: 0, flash: 0, ring: -1, cx: x0 + (x1 - x0) * .38, cy: y0 + (y1 - y0) * .55, band: 1 };
    const sweep = clock - SCAN, flash = clock - FLASH, ring = (clock - RIPPLE) / (END - RIPPLE);
    if (sweep < FLASH - SCAN) { out.line = y0 + (y1 - y0) * ease(clamp(sweep / SWEEP)); out.power = dim * Math.min(1, sweep / .15, (FLASH - SCAN - sweep) / .06); }
    else if (flash < .95) out.flash = .8 * dim * (flash < .12 ? 1 : Math.exp(-(flash - .12) / .16));
    if (ring >= 0 && ring < 1) { const far = Math.hypot(Math.max(out.cx - x0, x1 - out.cx), Math.max(out.cy - y0, y1 - out.cy)); out.band = Math.max(cellH * 4, far * .13); out.ring = ring * (far + out.band); out.power = .85 * dim; }
    return out;
  }
  function drawLine(l) {
    const left = Math.round((l.x0 - (l.x1 - l.x0) * .05) * dpr), span = Math.round((l.x1 - l.x0) * 1.1 * dpr), parts = 64, y = l.line * dpr;
    ctx.fillStyle = config.glow;
    for (let i = 0; i < parts; i++) {
      const a = Math.pow(Math.sin(Math.PI * (i + .5) / parts), .8) * l.power, x = left + Math.round(span * i / parts), w = left + Math.round(span * (i + 1) / parts) - x;
      for (const reach of [12, 8, 5, 3]) { ctx.globalAlpha = a * .035; ctx.fillRect(x, y - reach * dpr, w, reach * 2 * dpr); }
      ctx.globalAlpha = a * .95; ctx.fillRect(x, Math.round(y - .75 * dpr), w, Math.max(1, Math.round(1.5 * dpr)));
    }
    ctx.globalAlpha = 1;
  }

  const INKS = [.7, .85, 1], GLOWS = 6;
  function buildAtlas() {
    const h = cellH * dpr, glyphs = [];
    tileW = Math.max(1, Math.ceil(cellW * dpr)); tileH = Math.max(1, Math.ceil(h));
    const square = (g, cx, cy, side) => { const s = Math.max(1, Math.round(side)); g.fillRect(Math.round(cx - s / 2), Math.round(cy - s / 2), s, s); };
    if (config.style === 'dither') {
      glyphs.push((g, cx, cy) => { g.beginPath(); g.arc(cx, cy, h * .38, 0, Math.PI * 2); g.fill(); });
    } else if (config.style === 'dots') {
      for (let i = 1; i <= 9; i++) glyphs.push((g, cx, cy) => { g.beginPath(); g.arc(cx, cy, Math.max(.5, h * (.05 + .027 * i)), 0, Math.PI * 2); g.fill(); });
    } else if (config.style === 'ascii') {
      const font = '600 ' + (h * .95).toFixed(2) + 'px ui-monospace, "SFMono-Regular", Menlo, Consolas, "Liberation Mono", monospace';
      const unique = [...new Set(Array.from(String(config.characters || '')).slice(0, 24))].filter(ch => ch.trim());
      const text = ch => (g, cx, cy) => { g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, cx, cy); };
      // Order the set by the ink each glyph really lays down, whatever order it was typed in.
      atlas.width = tileW; atlas.height = tileH;
      const measured = unique.map(ch => {
        atlasCtx.clearRect(0, 0, tileW, tileH); atlasCtx.fillStyle = '#000'; text(ch)(atlasCtx, tileW / 2, tileH / 2);
        const d = atlasCtx.getImageData(0, 0, tileW, tileH).data; let ink = 0;
        for (let i = 3; i < d.length; i += 4) ink += d[i];
        return [ink, ch];
      }).filter(item => item[0] > 0).sort((a, b) => a[0] - b[0]);
      for (const item of measured) glyphs.push(text(item[1]));
    }
    if (!glyphs.length) {
      // Dot, colon and three block sizes: the short ramp of the reference look.
      glyphs.push((g, cx, cy) => square(g, cx, cy, h * .16));
      glyphs.push((g, cx, cy) => { square(g, cx, cy - h * .17, h * .16); square(g, cx, cy + h * .17, h * .16); });
      for (const side of [.28, .4, .52]) glyphs.push((g, cx, cy) => square(g, cx, cy, h * side));
    }
    levels = glyphs.length + 1;
    // One row per shade: three strengths of ink for sparse to dense areas, then ink lit up toward the glow colour.
    atlas.width = tileW * levels; atlas.height = tileH * (INKS.length + GLOWS);
    atlasCtx.clearRect(0, 0, atlas.width, atlas.height);
    glyphs.forEach((glyph, i) => {
      for (let shade = 0; shade < INKS.length + GLOWS; shade++) {
        const x = (i + 1) * tileW, y = shade * tileH, lit = (shade - INKS.length + 1) / GLOWS;
        atlasCtx.save(); atlasCtx.beginPath(); atlasCtx.rect(x, y, tileW, tileH); atlasCtx.clip();
        atlasCtx.fillStyle = config.ink; atlasCtx.globalAlpha = INKS[shade] || 1; glyph(atlasCtx, x + tileW / 2, y + tileH / 2);
        if (lit > 0) { atlasCtx.fillStyle = config.glow; atlasCtx.globalAlpha = lit; glyph(atlasCtx, x + tileW / 2, y + tileH / 2); }
        atlasCtx.restore();
      }
    });
  }
  function resize() {
    const box = root.getBoundingClientRect();
    width = Math.max(1, box.width); height = Math.max(1, box.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    cellH = clamp(Number(config.cell) || defaults.cell, 4, 48); cellW = Math.max(1, Math.round(cellH * .6 * dpr)) / dpr;
    // Equal dots sit on a square grid.
    if (config.style === 'dither') cellW = cellH = Math.max(1, Math.round(cellH * dpr)) / dpr;
    cols = Math.ceil(width / cellW); rows = Math.ceil(height / cellH);
    tone = new Float32Array(cols * rows); stir = new Float32Array(cols * rows); stirring = false;
    buildAtlas(); dirty = true;
  }

  function draw(now) {
    if (dirty) sample();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (config.background) { ctx.fillStyle = config.background; ctx.fillRect(0, 0, canvas.width, canvas.height); } else ctx.clearRect(0, 0, canvas.width, canvas.height);
    const top = levels - 1, step = reduced.matches ? 0 : Math.floor(now / 70), sx = cellW * dpr, sy = cellH * dpr, dither = config.style === 'dither';
    const gathering = running() && clock < GATHERED, lit = running() ? light() : null;
    let count = 0;
    if (gathering) ctx.globalAlpha = clamp(clock / .12);
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const i = row * cols + col, s = stir[i], t = tone[i];
        let level = dither ? (t > bayer[(row & 7) * 8 + (col & 7)] ? 1 : 0) : Math.round(t * top);
        if (s > .02 && !dither) {
          // A passing pointer knocks glyphs down a few sizes and throws specks into the gaps.
          const roll = hash(col + step * 7, row - step * 3);
          if (level) { if (roll < s) level = Math.floor(hash(col - step, row + step * 5) * level); }
          else if (roll < s * .18) level = 1;
        }
        if (!level) continue;
        let x = Math.round(col * sx), y = Math.round(row * sy), shade = dither ? t < .3 ? 0 : t < .6 ? 1 : 2 : 2;
        if (gathering) {
          // Every dot owns a random place on the stage and a slightly different departure.
          const p = ease(clamp((clock - GATHER - hash(col + 977, row + 131) * .35) / (GATHERED - GATHER - .35)));
          if (p < 1) { x += (hash(col * 3 + 11, row * 5 + 71) * (canvas.width - tileW) - x) * (1 - p); y += (hash(col * 7 + 401, row * 3 + 29) * (canvas.height - tileH) - y) * (1 - p); }
        }
        if (s > .02 && dither) {
          // Equal dots are thrown off their cells instead and drift back as the trace fades.
          const turn = hash(col + 53, row + 811) * Math.PI * 2, reach = s * s * hash(col + 307, row + 19) * config.radius * .45 * dpr;
          x += Math.cos(turn) * reach; y += Math.sin(turn) * reach;
        }
        if (lit) {
          let g = lit.flash;
          const py = (row + .5) * cellH;
          if (lit.line >= 0) g = Math.max(g, lit.power * (1 - Math.abs(py - lit.line) / 14));
          if (lit.ring >= 0) g = Math.max(g, lit.power * (1 - Math.abs(Math.hypot((col + .5) * cellW - lit.cx, py - lit.cy) - lit.ring) / lit.band));
          if (g > .08) shade = INKS.length - 1 + Math.min(GLOWS, Math.ceil(g * GLOWS));
        }
        ctx.drawImage(atlas, level * tileW, shade * tileH, tileW, tileH, x, y, tileW, tileH);
        count++;
      }
    }
    ctx.globalAlpha = 1;
    if (lit && lit.line >= 0) drawLine(lit);
    inked = count; frames++;
  }

  function playing() { return Boolean(film) && config.play && !reduced.matches && !film.paused; }
  function busy() { return playing() || stirring || running(); }
  function syncFilm() {
    if (!film) return;
    const want = config.play && !reduced.matches && visible && !document.hidden && !destroyed;
    if (want && film.paused) film.play().catch(() => {}); else if (!want && !film.paused) film.pause();
  }
  function tick(now) {
    frame = 0;
    if (destroyed) return;
    const dt = Math.min(.05, last ? (now - last) / 1000 : 0); last = now;
    if (stirring) {
      const decay = Math.exp(-dt / (reduced.matches ? .15 : .45));
      let alive = false;
      for (let i = 0; i < stir.length; i++) { const v = stir[i] * decay; stir[i] = v; if (v > .02) alive = true; }
      if (!alive) { stir.fill(0); stirring = false; }
    }
    if (running()) advance(dt);
    if (film && film.currentTime !== filmTime) { filmTime = film.currentTime; analyse(film, .12); dirty = true; }
    draw(now); setMotion();
    if (visible && !document.hidden && busy()) frame = requestAnimationFrame(tick); else last = 0;
  }
  function kick() { if (!frame && !destroyed && visible && !document.hidden && busy()) { last = 0; frame = requestAnimationFrame(tick); } }
  function render() { if (!destroyed) { draw(performance.now()); setMotion(); } }
  function refresh() { dirty = true; render(); kick(); }

  // New media arrives as scattered dots when the opening is enabled, otherwise as the finished picture.
  function enter() { dirty = true; finish(); if (!config.intro || !start()) refresh(); }

  function loadStill(url) {
    const version = ++stillVersion;
    if (!url) { still = null; config.source = ''; if (!film) { model.ready = false; fail(''); } refresh(); return Promise.resolve(true); }
    return new Promise((resolve, reject) => {
      const image = new Image();
      if (foreign(url)) image.crossOrigin = 'anonymous';
      image.onload = () => {
        if (destroyed || version !== stillVersion) { resolve(false); return; }
        // Halve repeatedly so every later reduction stays within what bilinear filtering can carry.
        const mips = [];
        let w = image.naturalWidth, h = image.naturalHeight, from = image;
        const fitted = Math.min(1, 1024 / Math.max(w, h));
        w = Math.max(1, Math.round(w * fitted)); h = Math.max(1, Math.round(h * fitted));
        for (;;) {
          const board = document.createElement('canvas'); board.width = w; board.height = h;
          const g = board.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(from, 0, 0, w, h);
          mips.push(board); from = board;
          if (Math.max(w, h) <= 96) break;
          w = Math.max(1, Math.round(w / 2)); h = Math.max(1, Math.round(h / 2));
        }
        still = { mips, width: mips[0].width, height: mips[0].height }; config.source = url;
        if (!film) analyse(mips[0], 1);
        if (!film) enter(); else refresh();
        resolve(true);
      };
      image.onerror = () => reject(new Error('无法读取这张图片'));
      image.src = url;
    });
  }
  function dropFilm(node) { node.pause(); node.removeAttribute('src'); node.load(); node.remove(); }
  function loadFilm(url) {
    const version = ++filmVersion;
    if (!url) {
      if (film) { dropFilm(film); film = null; }
      config.video = ''; filmTime = -1; model.ready = false;
      if (still) analyse(still.mips[0], 1);
      finish(); refresh(); return Promise.resolve(true);
    }
    return new Promise((resolve, reject) => {
      const node = document.createElement('video');
      node.muted = true; node.loop = true; node.playsInline = true; node.preload = 'auto';
      node.setAttribute('aria-hidden', 'true'); node.tabIndex = -1;
      // Kept in the tree, invisibly, so browsers keep decoding frames for the canvas.
      node.style.cssText = 'position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none';
      if (foreign(url)) node.crossOrigin = 'anonymous';
      node.addEventListener('loadeddata', () => {
        if (destroyed || version !== filmVersion) { dropFilm(node); resolve(false); return; }
        if (film) dropFilm(film);
        film = node; config.video = url; filmTime = -1; model.ready = false;
        on(node, 'playing', kick);
        on(node, 'seeked', () => { if (film === node && node.paused) { filmTime = node.currentTime; analyse(node, 1); refresh(); } });
        analyse(node, 1); enter(); syncFilm(); kick(); resolve(true);
      }, { once: true });
      node.addEventListener('error', () => { node.remove(); reject(new Error('无法播放这个视频')); }, { once: true });
      root.appendChild(node); node.src = url; node.load();
    });
  }

  function stamp(x0, y0, x1, y1) {
    const r = Math.max(cellH, config.radius), steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / cellW));
    for (let s = 1; s <= steps; s++) {
      const px = x0 + (x1 - x0) * s / steps, py = y0 + (y1 - y0) * s / steps;
      const c0 = Math.max(0, Math.floor((px - r) / cellW)), c1 = Math.min(cols - 1, Math.ceil((px + r) / cellW));
      const r0 = Math.max(0, Math.floor((py - r) / cellH)), r1 = Math.min(rows - 1, Math.ceil((py + r) / cellH));
      for (let row = r0; row <= r1; row++) for (let col = c0; col <= c1; col++) {
        const d = Math.hypot((col + .5) * cellW - px, (row + .5) * cellH - py) / r;
        if (d < 1) { const i = row * cols + col; stir[i] = Math.max(stir[i], .95 * (1 - d * d)); }
      }
    }
    stirring = true;
  }
  function move(event) {
    if (!config.interactive) return;
    const box = root.getBoundingClientRect(), x = event.clientX - box.left, y = event.clientY - box.top;
    stamp(lastX === null ? x : lastX, lastY === null ? y : lastY, x, y);
    lastX = x; lastY = y; kick();
  }
  function release() { lastX = lastY = null; }
  function calm() { release(); stir.fill(0); stirring = false; }

  on(root, 'pointermove', move);
  on(root, 'pointerdown', move);
  on(root, 'pointerleave', release);
  on(root, 'pointerup', event => { if (event.pointerType === 'touch') release(); });
  on(root, 'pointercancel', release);
  on(window, 'blur', () => { calm(); render(); });
  on(document, 'visibilitychange', () => { calm(); syncFilm(); if (!document.hidden) { render(); kick(); } });
  on(reduced, 'change', () => { if (reduced.matches) finish(); syncFilm(); render(); kick(); });
  const observer = new ResizeObserver(() => { resize(); render(); kick(); }); observer.observe(root);
  const viewport = typeof IntersectionObserver === 'function' ? new IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting; syncFilm();
    if (visible) { render(); kick(); } else calm();
  }) : null;
  viewport?.observe(root);
  if (!root.hasAttribute('role')) root.setAttribute('role', 'img');
  if (!root.hasAttribute('aria-label')) root.setAttribute('aria-label', '字符影像：图片或视频被印成一行行字符');
  canvas.setAttribute('aria-hidden', 'true');
  resize(); render();

  const api = {
    update(next = {}) {
      if (destroyed) return Promise.resolve(false);
      const { source, video, ...rest } = next, previous = { ...config };
      Object.assign(config, rest);
      if (previous.cell !== config.cell || previous.style !== config.style) resize();
      else if (['characters', 'ink', 'glow'].some(key => previous[key] !== config[key])) buildAtlas();
      if (!config.interactive) calm();
      syncFilm(); refresh();
      if (config.loop && config.scan && !(previous.loop && previous.scan) && !running() && !('source' in next || 'video' in next)) start(SCAN);
      const jobs = [];
      if ('source' in next && source !== config.source) jobs.push(loadStill(source));
      if ('video' in next && video !== config.video) jobs.push(loadFilm(video));
      return Promise.all(jobs).then(results => results.every(Boolean));
    },
    // Plays the sequence from the scattered dots; false when motion is reduced or nothing is loaded.
    replay() { return start(); },
    play(enabled = true) { if (destroyed) return; config.play = Boolean(enabled); syncFilm(); render(); kick(); },
    // Clears pointer traces, rewinds a video and brings a running sequence quickly to the finished picture; the play setting is kept.
    reset() {
      if (destroyed) return;
      calm(); if (film && film.currentTime) film.currentTime = 0;
      if (running()) closing = true;
      render(); kick();
    },
    // The frame currently on screen as a JPEG data URI, used as the still that ships with exported code.
    poster(limit = 960) {
      const m = media();
      if (!m || !m.width) return '';
      const scale = Math.min(1, limit / Math.max(m.width, m.height)), board = document.createElement('canvas');
      board.width = Math.max(1, Math.round(m.width * scale)); board.height = Math.max(1, Math.round(m.height * scale));
      const g = board.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, board.width, board.height);
      try { g.drawImage(m.node, 0, 0, board.width, board.height); return board.toDataURL('image/jpeg', .84); } catch { return ''; }
    },
    getConfig() { return { ...config }; },
    getState() { return { motion, stage: clock < 0 ? 'rest' : clock < GATHER ? 'scatter' : clock < GATHERED ? 'gather' : clock < SCAN || clock >= END ? 'hold' : clock < FLASH ? 'scan' : clock < RIPPLE ? 'flash' : 'ripple', media: film ? 'video' : still ? 'image' : 'none', polarity: polarity(), masked: model.masked, separated: config.auto && !model.masked && model.clusters.length > 0 && !fallback, cols, rows, levels, inked, frames }; },
    destroy() {
      if (destroyed) return;
      destroyed = true; stillVersion++; filmVersion++;
      cancelAnimationFrame(frame); frame = 0; events.abort(); observer.disconnect(); viewport?.disconnect();
      if (film) { dropFilm(film); film = null; }
      still = null; setMotion();
      if (root.libraryComponent === api) delete root.libraryComponent;
    }
  };
  root.libraryComponent = api;
  api.ready = api.update({ source: initial.source || '', video: initial.video || '' }).catch(() => false);
  return api;
};
