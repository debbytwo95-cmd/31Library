/* Brand Signals: each brand graphic is rasterised once into a 56 × 112 coverage table and drawn as
   short vertical lines in four width tiers. Real pointer entry sends one downward noise pass; detection
   lenses clip and re-draw the current frame. Canvas 2D only, no dependencies. */
function mountBrandSignals(root, initial = {}) {
  const COLS = 56, ROWS = 112, CELLS = COLS * ROWS, SX = 9, SY = 6;
  const TIERS = [0.055, 0.13, 0.25, 0.43];
  const SHARE = [0.65, 0.83, 0.94];
  const LEVELS = [0.42, 0.64, 0.86];
  const BOXES = [[12, 17], [10, 14], [8, 11]];
  const SIGMA = [9, 16, 20];
  const REGION = { x: 0.5, y: 0.4, width: 0.62, height: 0.42 };
  const GROW = 0.22, FADE_IN = 0.16, FADE_OUT = 0.2, GLIDE = 0.075, CROSSFADE = 0.18;
  // Card schemes: data-scheme picks the palette, data-brand only names the graphic.
  const PALETTES = {
    light: {
      background: ['#f6f6f8', '#d6d6db'], text: '#1d1d1f', muted: 'rgba(29,29,31,.52)', detect: '#1f6fff', tag: '#ffffff',
      levels: ['rgba(29,29,31,.3)', 'rgba(29,29,31,.5)', 'rgba(29,29,31,.72)', 'rgba(22,22,24,.94)', 'rgba(0,0,0,1)']
    },
    blue: {
      background: ['#141964', '#3b7dff'], text: '#ffffff', muted: 'rgba(255,255,255,.62)', detect: '#ffcd2e', tag: '#15183a',
      levels: ['rgba(140,182,255,.46)', 'rgba(166,201,255,.66)', 'rgba(194,220,255,.86)', 'rgba(228,240,255,1)', 'rgba(255,255,255,1)']
    },
    dark: {
      background: ['#0a0a0b', '#1a1a1c'], text: '#f1f1f2', muted: 'rgba(241,241,242,.5)', detect: '#ffffff', tag: '#0a0a0b',
      levels: ['rgba(186,20,32,.44)', 'rgba(212,26,38,.66)', 'rgba(232,34,44,.88)', 'rgba(255,70,64,1)', 'rgba(255,118,104,1)']
    },
    neutral: {
      background: ['#f4f4f5', '#dcdce0'], text: '#18181c', muted: 'rgba(24,24,28,.52)', detect: '#18181c', tag: '#ffffff',
      levels: ['rgba(24,24,28,.3)', 'rgba(24,24,28,.5)', 'rgba(24,24,28,.72)', 'rgba(24,24,28,.94)', 'rgba(0,0,0,1)']
    }
  };
  const defaults = { duration: 1.15, intensity: 1, zoom: 1.55, boxes: 3, links: true };
  const LIMITS = { duration: [0.6, 2.4, 100], intensity: [0, 1.6, 100], zoom: [1.2, 2.4, 100], boxes: [1, 3, 1] };
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const smooth = (edge0, edge1, value) => { const t = clamp((value - edge0) / (edge1 - edge0), 0, 1); return t * t * (3 - 2 * t); };
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  function sanitize(values, fallback) {
    const result = {};
    for (const [key, [min, max, precision]] of Object.entries(LIMITS)) {
      const value = Number(values[key]);
      result[key] = Number.isFinite(value) ? Math.round(clamp(value, min, max) * precision) / precision : fallback[key];
    }
    result.links = typeof values.links === 'boolean' ? values.links : fallback.links;
    return result;
  }
  function logoTable(values) {
    const result = {};
    if (values && typeof values === 'object') for (const [key, value] of Object.entries(values)) if (typeof value === 'string' && value) result[key] = value;
    return result;
  }
  let config = sanitize({ ...defaults, ...initial }, defaults);
  let logos = logoTable(initial.logos);
  let destroyed = false, frame = 0, last = 0;
  const events = new AbortController(), media = matchMedia('(prefers-reduced-motion: reduce)');
  const on = (target, type, handler) => target.addEventListener(type, handler, { signal: events.signal });

  // Seeded gradient noise: continuous in both axes, so the flow reads as a moving field rather than flicker.
  const noise = (() => {
    const perm = new Uint8Array(512), values = new Uint8Array(256);
    let seed = 0x31b5;
    const random = () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    for (let i = 0; i < 256; i++) values[i] = i;
    for (let i = 255; i > 0; i--) { const j = Math.floor(random() * (i + 1)); const swap = values[i]; values[i] = values[j]; values[j] = swap; }
    for (let i = 0; i < 512; i++) perm[i] = values[i & 255];
    const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
    const grad = (hash, x, y) => {
      switch (hash & 7) { case 0: return x + y; case 1: return y - x; case 2: return x - y; case 3: return -x - y; case 4: return x; case 5: return -x; case 6: return y; default: return -y; }
    };
    return (x, y) => {
      const fx = Math.floor(x), fy = Math.floor(y), X = fx & 255, Y = fy & 255;
      x -= fx; y -= fy;
      const u = fade(x), v = fade(y), a = perm[X] + Y, b = perm[X + 1] + Y;
      const n00 = grad(perm[a], x, y), n10 = grad(perm[b], x - 1, y), n01 = grad(perm[a + 1], x, y - 1), n11 = grad(perm[b + 1], x - 1, y - 1);
      const top = n00 + u * (n10 - n00), bottom = n01 + u * (n11 - n01);
      return top + v * (bottom - top);
    };
  })();
  const hash = (index, salt) => (Math.imul((index + 1) ^ salt, 2654435761) >>> 0) / 4294967296;

  function surface(width, height) { const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = height; return canvas; }
  // Transparent artwork uses alpha as ink. Opaque artwork measures the distance from its own corner colour.
  function inkBackground(pixels, size, [x, y, width, height]) {
    const points = [[x + 1, y + 1], [x + width - 2, y + 1], [x + 1, y + height - 2], [x + width - 2, y + height - 2]];
    let alpha = 0; const colour = [0, 0, 0];
    for (const [px, py] of points) {
      const i = (clamp(Math.round(py), 0, size - 1) * size + clamp(Math.round(px), 0, size - 1)) * 4;
      colour[0] += pixels[i]; colour[1] += pixels[i + 1]; colour[2] += pixels[i + 2]; alpha += pixels[i + 3];
    }
    return alpha / 4 > 235 ? colour.map(value => value / 4) : null;
  }
  function ink(data, i, background) {
    const alpha = data[i + 3] / 255;
    if (!background) return alpha;
    return alpha * Math.min(1, Math.max(Math.abs(data[i] - background[0]), Math.abs(data[i + 1] - background[1]), Math.abs(data[i + 2] - background[2])) / 128);
  }

  // Rasterise once: trim the artwork to its ink, fit it into the upper-middle region, then measure coverage
  // and the covered vertical extent of every cell (9 × 6 sub-samples keep the 3:2 cell proportion).
  function sample(image, salt) {
    const size = 640, work = surface(size, size), w = work.getContext('2d', { willReadFrequently: true });
    const natural = image.naturalWidth > 0 && image.naturalHeight > 0 ? image.naturalWidth / image.naturalHeight : 1;
    const dw = natural >= 1 ? size : size * natural, dh = natural >= 1 ? size / natural : size, placed = [(size - dw) / 2, (size - dh) / 2, dw, dh];
    w.drawImage(image, ...placed);
    const pixels = w.getImageData(0, 0, size, size).data, background = inkBackground(pixels, size, placed);
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      if (ink(pixels, (y * size + x) * 4, background) > 0.06) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 < 0) return null;
    const bw = x1 - x0 + 1, bh = y1 - y0 + 1, aspect = bw / bh, cardHeight = 4 / 3;
    let width = REGION.width, height = width / aspect;
    if (height > REGION.height * cardHeight) { height = REGION.height * cardHeight; width = height * aspect; }
    const GW = COLS * SX, GH = ROWS * SY, grid = surface(GW, GH), g = grid.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high';
    g.drawImage(work, x0, y0, bw, bh, (REGION.x - width / 2) * GW, (REGION.y * cardHeight - height / 2) * GW, width * GW, height * GW);
    const data = g.getImageData(0, 0, GW, GH).data;
    const lum = new Float32Array(CELLS), top = new Float32Array(CELLS), bottom = new Float32Array(CELLS);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      let total = 0, first = -1, final = -1;
      for (let sy = 0; sy < SY; sy++) {
        let row = 0; const base = ((r * SY + sy) * GW + c * SX) * 4;
        for (let sx = 0; sx < SX; sx++) row += ink(data, base + sx * 4, background);
        total += row;
        if (row / SX > 0.2) { if (first < 0) first = sy; final = sy; }
      }
      const i = r * COLS + c;
      lum[i] = total / (SX * SY);
      if (first >= 0) { top[i] = first / SY; bottom[i] = (final + 1) / SY; }
    }
    const cells = [], energy = new Float32Array(CELLS), light = new Float32Array(CELLS);
    const bounds = { c0: COLS, r0: ROWS, c1: -1, r1: -1 }, ox = (salt % 97) * 3.1, oy = (salt % 89) * 2.3;
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
      const i = r * COLS + c;
      if (lum[i] < 0.1 || bottom[i] <= top[i]) continue;
      cells.push(i);
      bounds.c0 = Math.min(bounds.c0, c); bounds.c1 = Math.max(bounds.c1, c); bounds.r0 = Math.min(bounds.r0, r); bounds.r1 = Math.max(bounds.r1, r);
      const node = clamp(0.5 + 0.9 * noise(c * 0.21 + ox, r * 0.105 + oy), 0, 1);
      energy[i] = lum[i] * (0.25 + 0.75 * node * node) + (hash(i, salt) - 0.5) * 0.06;
      light[i] = lum[i] * (0.7 + 0.3 * node);
    }
    if (!cells.length) return null;
    const sorted = cells.map(i => energy[i]).sort((a, b) => a - b), at = p => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
    const thresholds = SHARE.map(at), gain = Math.max(0.35, (thresholds[2] - at(0.25)) * 1.35);
    const integral = new Float64Array((COLS + 1) * (ROWS + 1));
    for (let r = 0; r < ROWS; r++) {
      let row = 0;
      for (let c = 0; c < COLS; c++) { row += lum[r * COLS + c]; integral[(r + 1) * (COLS + 1) + c + 1] = integral[r * (COLS + 1) + c + 1] + row; }
    }
    return { lum, top, bottom, cells: Int32Array.from(cells), energy, light, thresholds, gain, bounds, integral };
  }
  const tierOf = (value, thresholds) => value < thresholds[0] ? 0 : value < thresholds[1] ? 1 : value < thresholds[2] ? 2 : 3;
  const levelOf = value => value < LEVELS[0] ? 0 : value < LEVELS[1] ? 1 : value < LEVELS[2] ? 2 : 3;

  const cards = [...root.querySelectorAll('.brand-signal')].map(createCard);
  function createCard(element, index) {
    const brand = element.dataset.brand || 'brand', palette = PALETTES[element.dataset.scheme] || PALETTES.neutral;
    let canvas = element.querySelector('.brand-signal-canvas'), created = false;
    if (!canvas) { canvas = document.createElement('canvas'); canvas.className = 'brand-signal-canvas'; canvas.setAttribute('aria-hidden', 'true'); element.prepend(canvas); created = true; }
    const layer = document.createElement('div');
    layer.className = 'brand-signal-tags'; layer.setAttribute('aria-hidden', 'true');
    const tags = [0, 1, 2].map(() => { const tag = document.createElement('span'); tag.className = 'brand-signal-tag'; tag.hidden = true; layer.append(tag); return tag; });
    element.append(layer);
    const properties = { '--brand-signal-top': palette.background[0], '--brand-signal-bottom': palette.background[1], '--brand-signal-text': palette.text, '--brand-signal-muted': palette.muted, '--brand-signal-detect': palette.detect, '--brand-signal-tag-text': palette.tag };
    for (const [key, value] of Object.entries(properties)) element.style.setProperty(key, value);
    let salt = 7 + index * 131;
    for (const char of brand) salt = Math.imul(salt ^ char.charCodeAt(0), 16777619) >>> 0;
    return {
      element, brand, palette, canvas, created, layer, tags, properties, salt, context: canvas.getContext('2d'),
      width: 0, height: 0, ratio: 1, gradient: null, grid: null, state: 'loading', token: 0,
      tier: new Uint8Array(CELLS), level: new Uint8Array(CELLS), passes: [], boxes: [],
      active: false, touch: null, cell: null, quantum: '', dirty: true, still: false
    };
  }
  function summary() { return cards.map(card => ({ brand: card.brand, state: card.state })); }
  function setState(card, state) {
    card.state = state; card.element.dataset.logoState = state; card.dirty = true; schedule();
    root.dispatchEvent(new CustomEvent('brandsignalsstate', { detail: summary() }));
  }
  function load(card) {
    const token = ++card.token, source = logos[card.brand] || card.element.dataset.logo || '';
    card.grid = null; card.passes = []; card.boxes = []; card.quantum = ''; card.still = false;
    // No source: keep the layout empty and report the missing graphic instead of drawing a substitute.
    if (!source) { setState(card, 'missing'); return; }
    setState(card, 'loading');
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      if (destroyed || token !== card.token) return;
      try {
        card.grid = sample(image, card.salt);
        if (!card.grid) throw new Error('No visible ink in ' + source);
        card.still = false; frameState(card);
        setState(card, 'ready');
      } catch (error) { console.warn('Brand Signals: cannot sample ' + card.brand + '.', error); setState(card, 'error'); }
    };
    image.onerror = () => { if (!destroyed && token === card.token) { console.warn('Brand Signals: graphic unavailable for ' + card.brand + '.'); setState(card, 'error'); } };
    image.src = source;
  }

  function measure(card) {
    const box = card.element.getBoundingClientRect(), ratio = clamp(devicePixelRatio || 1, 1, 3);
    if (!box.width || !box.height) return;
    if (box.width === card.width && box.height === card.height && ratio === card.ratio) return;
    card.width = box.width; card.height = box.height; card.ratio = ratio;
    card.canvas.width = Math.max(1, Math.round(box.width * ratio)); card.canvas.height = Math.max(1, Math.round(box.height * ratio));
    const gradient = card.context.createLinearGradient(0, 0, 0, box.height);
    card.palette.background.forEach((colour, i, list) => gradient.addColorStop(i / (list.length - 1), colour));
    card.gradient = gradient; card.dirty = true;
  }

  // One noise pass: a band travels from above to below the logo while the noise field itself drifts down.
  function frameState(card) {
    const g = card.grid;
    if (!card.passes.length) {
      if (card.still) return;
      for (const i of g.cells) { card.tier[i] = tierOf(g.energy[i], g.thresholds); card.level[i] = levelOf(g.light[i]); }
      card.still = true; return;
    }
    const rows = Math.max(1, g.bounds.r1 - g.bounds.r0 + 1), gain = g.gain * config.intensity, lift = 0.95 * config.intensity;
    const passes = card.passes.map(pass => {
      const s = clamp(pass.time / config.duration, 0, 1);
      return { s, x: pass.x, y: pass.y, front: -0.22 + 1.44 * s, envelope: smooth(0, 0.1, s) * (1 - smooth(0.8, 1, s)) * pass.fade };
    });
    for (const i of g.cells) {
      const c = i % COLS, r = (i - c) / COLS, v = (r + 0.5 - g.bounds.r0) / rows;
      let a = 0;
      for (const p of passes) {
        if (p.envelope <= 0) continue;
        const d = v - p.front, band = d > 0 ? Math.exp(-(d * d) / 0.01) : Math.exp(-(d * d) / 0.11);
        if (band < 0.01) continue;
        const n = Math.pow(clamp(noise(c * 0.19 + p.x, r * 0.085 - p.s * 2.6 + p.y) * 1.5 + 0.55, 0, 1), 1.5);
        a = Math.max(a, p.envelope * band * n);
      }
      card.tier[i] = tierOf(g.energy[i] + a * gain, g.thresholds);
      card.level[i] = levelOf(g.light[i] + a * lift);
    }
    card.still = false;
  }

  // Lines are batched by width tier and brightness level: at most 20 strokes per pass over the grid.
  function strokeLines(ctx, card, area, widthScale, boost, zoom) {
    const g = card.grid, cw = card.width / COLS, ch = card.height / ROWS, floor = 0.5 / card.ratio / zoom, paths = [];
    let runKey = -1, runX = 0, runTop = 0, runBottom = 0, runColumn = -1, runRow = -1, runOpen = false;
    const flush = () => { if (runKey >= 0) { const path = paths[runKey] || (paths[runKey] = new Path2D()); path.moveTo(runX, runTop); path.lineTo(runX, runBottom); } runKey = -1; };
    for (const i of g.cells) {
      const c = i % COLS, r = (i - c) / COLS;
      if (area && (c < area[0] || c > area[2] || r < area[1] || r > area[3])) continue;
      const tier = card.tier[i], level = Math.min(4, card.level[i] + boost), key = tier * 5 + level, x = (c + 0.5) * cw;
      let y0 = (r + g.top[i]) * ch, y1 = (r + g.bottom[i]) * ch;
      if (tier >= 2) {
        // Round-capped nodes stay inside their own cell, leaving a short gap to the next row.
        flush();
        const inset = Math.max(TIERS[tier] * cw * widthScale, floor) / 2 + ch * 0.1;
        if (y1 - y0 > inset * 2) { y0 += inset; y1 -= inset; } else { y0 = (y0 + y1) / 2 - 0.005; y1 = y0 + 0.01; }
        const path = paths[key] || (paths[key] = new Path2D()); path.moveTo(x, y0); path.lineTo(x, y1);
        continue;
      }
      // Flat hairlines in the same column merge into one continuous skeleton line.
      if (key === runKey && c === runColumn && r === runRow + 1 && runOpen && g.top[i] === 0) { runBottom = y1; runRow = r; runOpen = g.bottom[i] === 1; continue; }
      flush();
      runKey = key; runX = x; runTop = y0; runBottom = y1; runColumn = c; runRow = r; runOpen = g.bottom[i] === 1;
    }
    flush();
    for (let key = 0; key < paths.length; key++) {
      if (!paths[key]) continue;
      const tier = Math.floor(key / 5);
      ctx.lineWidth = Math.max(TIERS[tier] * cw * widthScale, floor);
      ctx.lineCap = tier >= 2 ? 'round' : 'butt';
      ctx.strokeStyle = card.palette.levels[key % 5];
      ctx.stroke(paths[key]);
    }
  }
  function boxRect(card, box) {
    const cw = card.width / COLS, ch = card.height / ROWS, scale = 0.3 + 0.7 * easeOut(box.grow);
    const w = box.rect.w * cw, h = box.rect.h * ch, cx = (box.rect.c + box.rect.w / 2) * cw, cy = (box.rect.r + box.rect.h / 2) * ch;
    return { x: cx - (w * scale) / 2, y: cy - (h * scale) / 2, w: w * scale, h: h * scale, cx, cy };
  }
  function drawLens(ctx, card, box, rect) {
    const zoom = config.zoom, cw = card.width / COLS, ch = card.height / ROWS;
    ctx.save();
    ctx.beginPath(); ctx.rect(rect.x, rect.y, rect.w, rect.h); ctx.clip();
    ctx.globalAlpha = box.alpha;
    ctx.fillStyle = card.gradient; ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    ctx.globalAlpha = box.alpha * 0.06; ctx.fillStyle = card.palette.detect; ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    ctx.globalAlpha = box.alpha;
    ctx.translate(rect.cx, rect.cy); ctx.scale(zoom, zoom); ctx.translate(-rect.cx, -rect.cy);
    const hw = rect.w / 2 / zoom, hh = rect.h / 2 / zoom;
    strokeLines(ctx, card, [Math.floor((rect.cx - hw) / cw) - 1, Math.floor((rect.cy - hh) / ch) - 1, Math.ceil((rect.cx + hw) / cw) + 1, Math.ceil((rect.cy + hh) / ch) + 1], 1.15, 1, zoom);
    ctx.restore();
  }
  function drawFrames(ctx, card, shown) {
    // A 1 CSS px border (2 device px at most) snapped to the device grid stays crisp at every pixel ratio.
    const ratio = card.ratio, snap = value => Math.round(value * ratio) / ratio, line = Math.max(1, Math.round(ratio * 0.75)) / ratio, half = line / 2;
    ctx.strokeStyle = ctx.fillStyle = card.palette.detect;
    if (config.links) {
      ctx.lineWidth = line; ctx.lineCap = 'butt';
      for (let k = 1; k < shown.length; k++) {
        const [a, ra] = shown[k - 1], [b, rb] = shown[k], dx = rb.cx - ra.cx, dy = rb.cy - ra.cy;
        const exit = Math.min(dx ? ra.w / 2 / Math.abs(dx) : Infinity, dy ? ra.h / 2 / Math.abs(dy) : Infinity);
        const enter = 1 - Math.min(dx ? rb.w / 2 / Math.abs(dx) : Infinity, dy ? rb.h / 2 / Math.abs(dy) : Infinity);
        if (!(exit < enter)) continue;
        ctx.globalAlpha = Math.min(a.alpha, b.alpha) * 0.72;
        ctx.beginPath(); ctx.moveTo(ra.cx + dx * exit, ra.cy + dy * exit); ctx.lineTo(ra.cx + dx * enter, ra.cy + dy * enter); ctx.stroke();
      }
    }
    const dot = card.width < 220 ? 3 : 4;
    for (const [box, rect] of shown) {
      ctx.globalAlpha = box.alpha;
      const x = snap(rect.x), y = snap(rect.y), w = snap(rect.x + rect.w) - x, h = snap(rect.y + rect.h) - y;
      ctx.lineWidth = line; ctx.strokeRect(x + half, y + half, Math.max(0, w - 2 * half), Math.max(0, h - 2 * half));
      for (const [px, py] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) ctx.fillRect(snap(px - dot / 2), snap(py - dot / 2), dot, dot);
    }
    ctx.globalAlpha = 1;
  }
  function paintTags(card, shown) {
    const used = new Set();
    for (const [box, rect] of shown) {
      const tag = card.tags[box.tag];
      used.add(box.tag);
      const text = 'X' + String(Math.floor(box.target.c + box.target.w / 2)).padStart(2, '0') + ' Y' + String(Math.floor(box.target.r + box.target.h / 2)).padStart(3, '0');
      if (tag.textContent !== text) tag.textContent = text;
      const above = rect.y > 18, x = clamp(rect.x, 0, Math.max(0, card.width - 64));
      tag.style.transform = 'translate(' + x.toFixed(2) + 'px,' + (above ? rect.y - 3 : rect.y + rect.h + 3).toFixed(2) + 'px)' + (above ? ' translateY(-100%)' : '');
      tag.style.opacity = box.alpha.toFixed(3);
      if (tag.hidden) tag.hidden = false;
    }
    card.tags.forEach((tag, i) => { if (!used.has(i) && !tag.hidden) tag.hidden = true; });
  }
  function paint(card) {
    card.dirty = false;
    if (!card.width || !card.height) return;
    const ctx = card.context;
    ctx.setTransform(card.ratio, 0, 0, card.ratio, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = card.gradient; ctx.fillRect(0, 0, card.width, card.height);
    const shown = [];
    if (card.grid) {
      frameState(card);
      strokeLines(ctx, card, null, 1, 0, 1);
      for (const box of [...card.boxes].sort((a, b) => a.slot - b.slot)) if (box.alpha > 0.002) shown.push([box, boxRect(card, box)]);
      for (const [box, rect] of shown) drawLens(ctx, card, box, rect);
      drawFrames(ctx, card, shown);
    }
    paintTags(card, shown);
  }

  // Detection reads the original coverage table only, so boxes never chase the animated noise.
  function boxSum(g, c, r, w, h) {
    const W = COLS + 1, I = g.integral;
    return I[(r + h) * W + c + w] - I[r * W + c + w] - I[(r + h) * W + c] + I[r * W + c];
  }
  function range(low, high, size, limit) {
    const min = Math.max(0, low), max = Math.min(limit - 1, high) - size + 1;
    if (max >= min) return [min, max];
    const centre = clamp(Math.round((low + high + 1 - size) / 2), 0, limit - size);
    return [centre, centre];
  }
  function detect(card) {
    const g = card.grid, b = g.bounds, picks = [], mc = card.cell.qc * 2 + 1, mr = card.cell.qr * 3 + 1.5;
    for (let slot = 0; slot < config.boxes; slot++) {
      const [w, h] = BOXES[slot], sigma = SIGMA[slot], [c0, c1] = range(b.c0 - 2, b.c1 + 2, w, COLS), [r0, r1] = range(b.r0 - 3, b.r1 + 3, h, ROWS);
      let best = null, score = 0;
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) {
        // Boxes keep a 2-column / 5-row gap: no overlap, and room for the coordinate tag above each frame.
        if (picks.some(p => !(c >= p.c + p.w + 2 || c + w + 2 <= p.c || r >= p.r + p.h + 5 || r + h + 5 <= p.r))) continue;
        const mean = boxSum(g, c, r, w, h) / (w * h);
        if (mean < 0.28) continue;
        const dx = (c + w / 2 - mc) * 1.5, dy = r + h / 2 - mr;
        let value = mean * mean * Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma));
        if (card.boxes.some(box => box.alive && box.target.c === c && box.target.r === r && box.target.w === w)) value *= 1.06;
        if (value > score) { score = value; best = { c, r, w, h, mean }; }
      }
      if (!best) break;
      picks.push(best);
    }
    assign(card, picks);
  }
  // Reuse existing boxes along the shortest total path, so quantised updates glide instead of re-spawning.
  function assign(card, picks) {
    const existing = card.boxes, n = Math.max(picks.length, existing.length), order = [...Array(n).keys()];
    const distance = (a, b) => Math.hypot((a.c + a.w / 2 - b.c - b.w / 2) * 1.5, a.r + a.h / 2 - b.r - b.h / 2);
    let best = order, cost = Infinity;
    (function permute(list, k) {
      if (k === list.length) {
        let total = 0;
        for (let i = 0; i < picks.length; i++) total += list[i] < existing.length ? distance(picks[i], existing[list[i]].target) : 40;
        if (total < cost) { cost = total; best = list.slice(); }
        return;
      }
      for (let i = k; i < list.length; i++) { [list[k], list[i]] = [list[i], list[k]]; permute(list, k + 1); [list[k], list[i]] = [list[i], list[k]]; }
    })(order.slice(), 0);
    const reused = new Set(), next = [], quick = media.matches;
    picks.forEach((pick, slot) => {
      let box = best[slot] < existing.length ? existing[best[slot]] : null;
      if (box) reused.add(box);
      else {
        const taken = new Set(existing.map(item => item.tag).concat(next.map(item => item.tag)));
        box = { rect: { c: pick.c, r: pick.r, w: pick.w, h: pick.h }, grow: quick ? 1 : 0, alpha: quick ? 1 : 0, tag: [0, 1, 2].find(i => !taken.has(i)) };
      }
      Object.assign(box, { slot, target: { ...pick }, alive: true });
      next.push(box);
    });
    for (const box of existing) if (!reused.has(box)) { box.alive = false; if (quick) box.alpha = 0; next.push(box); }
    card.boxes = next.filter(box => box.alive || box.alpha > 0);
  }

  function advance(card, dt) {
    let busy = false;
    if (card.passes.length) {
      for (const pass of card.passes) { pass.time += dt; if (pass.fading) pass.fade -= dt / CROSSFADE; }
      card.passes = card.passes.filter(pass => pass.time < config.duration && pass.fade > 0);
      busy = card.passes.length > 0; card.dirty = true;
    }
    const quick = media.matches, follow = quick ? 1 : 1 - Math.exp(-dt / GLIDE);
    for (const box of card.boxes) {
      const before = box.grow + box.alpha * 2;
      if (box.alive) { box.grow = quick ? 1 : Math.min(1, box.grow + dt / GROW); box.alpha = quick ? 1 : Math.min(1, box.alpha + dt / FADE_IN); }
      else box.alpha = quick ? 0 : Math.max(0, box.alpha - dt / FADE_OUT);
      let changed = box.grow + box.alpha * 2 !== before;
      for (const key of ['c', 'r', 'w', 'h']) {
        const d = box.target[key] - box.rect[key];
        if (!d) continue;
        box.rect[key] = Math.abs(d) < 0.01 ? box.target[key] : box.rect[key] + d * follow;
        changed = true;
      }
      if (changed) { busy = true; card.dirty = true; }
    }
    card.boxes = card.boxes.filter(box => box.alive || box.alpha > 0);
    return busy;
  }
  function tick(now) {
    frame = 0;
    if (destroyed) return;
    const dt = last ? Math.min(0.05, Math.max(0, (now - last) / 1000)) : 1 / 60;
    last = now;
    let busy = false;
    for (const card of cards) { if (advance(card, dt)) busy = true; if (card.dirty) paint(card); }
    if (busy && !document.hidden) frame = requestAnimationFrame(tick); else last = 0;
  }
  function schedule() { if (!frame && !destroyed && !document.hidden) frame = requestAnimationFrame(tick); }

  function locate(card, event) {
    const box = card.element.getBoundingClientRect();
    if (!box.width || !box.height) return null;
    const c = clamp(Math.floor((event.clientX - box.left) / box.width * COLS), 0, COLS - 1), r = clamp(Math.floor((event.clientY - box.top) / box.height * ROWS), 0, ROWS - 1);
    return { c, r, qc: Math.floor(c / 2), qr: Math.floor(r / 3) };
  }
  function track(card, event) {
    const cell = locate(card, event);
    if (!cell) return;
    card.cell = cell;
    // Quantise first: inside one 2 × 3 cell block the candidate set cannot change, so a still pointer keeps still boxes.
    const key = cell.qc + ':' + cell.qr + ':' + config.boxes;
    if (key === card.quantum || !card.grid) return;
    card.quantum = key; detect(card); card.dirty = true; schedule();
  }
  function enter(card, event) {
    card.active = true; card.quantum = '';
    if (card.grid && !media.matches) {
      for (const pass of card.passes) pass.fading = true;
      card.passes.push({ time: 0, fade: 1, fading: false, x: Math.random() * 256, y: Math.random() * 256 });
      if (card.passes.length > 3) card.passes.splice(0, card.passes.length - 3);
    }
    track(card, event); card.dirty = true; schedule();
  }
  function leave(card) {
    card.active = false; card.touch = null; card.quantum = ''; card.cell = null;
    for (const box of card.boxes) { box.alive = false; if (media.matches) box.alpha = 0; }
    card.dirty = true; schedule();
  }
  function clear() {
    cancelAnimationFrame(frame); frame = 0; last = 0;
    for (const card of cards) { card.active = false; card.touch = null; card.cell = null; card.quantum = ''; card.passes = []; card.boxes = []; card.still = false; paint(card); }
  }
  for (const card of cards) {
    const element = card.element;
    on(element, 'pointerenter', event => { if (event.pointerType !== 'touch') enter(card, event); });
    on(element, 'pointermove', event => {
      if (event.pointerType === 'touch') { if (card.touch === event.pointerId) track(card, event); return; }
      if (!card.active) enter(card, event); else track(card, event);
    });
    on(element, 'pointerleave', event => { if (event.pointerType !== 'touch') leave(card); });
    // Touch is a press, not simulated hover: the press starts the pass, lifting or cancelling releases the boxes.
    on(element, 'pointerdown', event => { if (event.pointerType === 'touch') { card.touch = event.pointerId; enter(card, event); } });
    for (const type of ['pointerup', 'pointercancel']) on(element, type, event => { if (event.pointerType === 'touch' && event.pointerId === card.touch) leave(card); });
  }
  on(window, 'blur', clear);
  on(window, 'pagehide', clear);
  on(document, 'visibilitychange', () => { if (document.hidden) clear(); });
  on(media, 'change', () => { for (const card of cards) { card.passes = []; card.still = false; card.dirty = true; } schedule(); });
  const observer = new ResizeObserver(() => { cards.forEach(measure); for (const card of cards) if (card.dirty) paint(card); });
  cards.forEach(card => { observer.observe(card.element); measure(card); });
  (function watchRatio() {
    const query = matchMedia('(resolution: ' + (devicePixelRatio || 1) + 'dppx)');
    if (query.addEventListener) query.addEventListener('change', () => { if (destroyed) return; cards.forEach(measure); cards.forEach(card => card.dirty && paint(card)); watchRatio(); }, { once: true, signal: events.signal });
  })();
  cards.forEach(load);
  cards.forEach(paint);

  const api = {
    getConfig: () => ({ ...config }),
    update(values = {}) {
      if (destroyed) return;
      const previous = config.boxes;
      config = sanitize({ ...config, ...values }, config);
      if (values.logos !== undefined) { logos = { ...logos, ...logoTable(values.logos) }; cards.forEach(load); }
      for (const card of cards) {
        if (config.boxes !== previous && card.active && card.cell && card.grid) { card.quantum = ''; detect(card); card.quantum = card.cell.qc + ':' + card.cell.qr + ':' + config.boxes; }
        card.still = false; card.dirty = true;
      }
      schedule();
    },
    clear,
    reset() { if (destroyed) return; config = { ...defaults }; clear(); },
    inspect() {
      return cards.map(card => {
        const tiers = [0, 0, 0, 0], levels = [0, 0, 0, 0, 0];
        if (card.grid) for (const i of card.grid.cells) { tiers[card.tier[i]]++; levels[card.level[i]]++; }
        return {
          brand: card.brand, state: card.state, lines: card.grid ? card.grid.cells.length : 0, bounds: card.grid ? { ...card.grid.bounds } : null,
          tiers, levels, passes: card.passes.length, active: card.active, animating: frame !== 0,
          boxes: card.boxes.filter(box => box.alive).sort((a, b) => a.slot - b.slot).map(box => ({ ...box.target }))
        };
      });
    },
    destroy() {
      if (destroyed) return;
      destroyed = true; cancelAnimationFrame(frame); frame = 0; events.abort(); observer.disconnect();
      for (const card of cards) {
        card.token++; card.layer.remove(); delete card.element.dataset.logoState;
        for (const key of Object.keys(card.properties)) card.element.style.removeProperty(key);
        if (card.created) card.canvas.remove();
      }
      if (root.libraryComponent === api) delete root.libraryComponent;
    }
  };
  root.libraryComponent = api;
  return api;
}
