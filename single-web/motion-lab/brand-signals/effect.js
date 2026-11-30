/* Brand Signals: each brand graphic is rasterised once into a 56 × 112 coverage table and drawn as
   translucent vertical lines in four width tiers. A real pointer entry sends one downward scan; detection
   lenses re-sample the current frame at a larger scale on the same column grid. Canvas 2D, no dependencies. */
function mountBrandSignals(root, initial = {}) {
  const COLS = 56, ROWS = 112, CELLS = COLS * ROWS, SX = 9, SY = 6, GW = COLS * SX, GH = ROWS * SY;
  const TIERS = [0.055, 0.13, 0.25, 0.43];
  const SHARE = [0.3, 0.72, 0.9];
  const LEVELS = [0.4, 0.62, 0.84];
  const BOXES = [[22, 40], [18, 20], [14, 22], [10, 15]];
  const SIZE_BONUS = [1.45, 1.2, 1.1, 1], MIN_MEAN = [0.22, 0.26, 0.3, 0.32], REACH = [12, 30];
  const REGION = { x: 0.5, y: 0.4, width: 0.86, height: 0.48 };
  const GROW = 0.22, SHRINK = 0.16, GLIDE = 0.06, CROSSFADE = 0.18, SWEEP = 0.42;
  const rgba = (rgb, alpha) => 'rgba(' + rgb.join(',') + ',' + alpha + ')';
  // Card schemes: data-scheme picks the palette, data-brand only names the graphic.
  const scheme = (ink, levels, field, speck, background, detect, tag, text, muted) => ({
    background, detect, tag, text, muted, speck, levels: levels.map(alpha => rgba(ink, alpha)), field: field.map(alpha => rgba(ink, alpha))
  });
  const PALETTES = {
    light: scheme([29, 29, 31], [0.16, 0.24, 0.34, 0.48, 0.72], [0.07, 0.13, 0.2], 'rgba(29,29,31,.7)', ['#f6f6f8', '#d6d6db'], '#1f6fff', '#ffffff', '#1d1d1f', 'rgba(29,29,31,.52)'),
    blue: scheme([168, 186, 255], [0.2, 0.3, 0.42, 0.56, 0.82], [0.1, 0.19, 0.3], 'rgba(232,238,255,.8)', ['#170f59', '#312fa8', '#4b4cf7'], '#e900f0', '#ffffff', '#ffffff', 'rgba(255,255,255,.62)'),
    dark: scheme([255, 58, 62], [0.2, 0.3, 0.44, 0.6, 0.86], [0.08, 0.15, 0.24], 'rgba(255,178,172,.82)', ['#171717', '#171717'], '#ffffff', '#171717', '#f1f1f2', 'rgba(241,241,242,.5)')
  };
  PALETTES.neutral = PALETTES.light;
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

  // Seeded gradient noise: continuous in both axes, so the scan reads as a moving field rather than flicker.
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
  function boxSum(integral, c, r, w, h) {
    const W = COLS + 1;
    return integral[(r + h) * W + c + w] - integral[r * W + c + w] - integral[(r + h) * W + c] + integral[r * W + c];
  }

  // Rasterise once: trim the artwork to its ink, fit it into the upper-middle region, keep a 504 × 672 coverage
  // map for the lenses, then measure every cell's coverage and covered vertical extent (9 × 6 sub-samples).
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
    const grid = surface(GW, GH), g = grid.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high';
    g.drawImage(work, x0, y0, bw, bh, (REGION.x - width / 2) * GW, (REGION.y * cardHeight - height / 2) * GW, width * GW, height * GW);
    const data = g.getImageData(0, 0, GW, GH).data, fine = new Uint8Array(GW * GH);
    for (let i = 0; i < GW * GH; i++) fine[i] = Math.round(ink(data, i * 4, background) * 255);
    const lum = new Float32Array(CELLS), top = new Float32Array(CELLS), bottom = new Float32Array(CELLS);
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      let total = 0, first = -1, final = -1;
      for (let sy = 0; sy < SY; sy++) {
        let row = 0; const base = (r * SY + sy) * GW + c * SX;
        for (let sx = 0; sx < SX; sx++) row += fine[base + sx];
        row /= 255; total += row;
        if (row / SX > 0.2) { if (first < 0) first = sy; final = sy; }
      }
      const i = r * COLS + c;
      lum[i] = total / (SX * SY);
      if (first >= 0) { top[i] = first / SY; bottom[i] = (final + 1) / SY; }
    }
    const cells = [], logo = new Uint8Array(CELLS), speck = new Uint8Array(CELLS);
    const bounds = { c0: COLS, r0: ROWS, c1: -1, r1: -1 };
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
      const i = r * COLS + c;
      if (lum[i] < 0.1 || bottom[i] <= top[i]) continue;
      cells.push(i); logo[i] = 1;
      bounds.c0 = Math.min(bounds.c0, c); bounds.c1 = Math.max(bounds.c1, c); bounds.r0 = Math.min(bounds.r0, r); bounds.r1 = Math.max(bounds.r1, r);
    }
    if (!cells.length) return null;
    const result = { lum, top, bottom, fine, logo, speck, bounds, salt, ox: (salt % 97) * 3.1, oy: (salt % 89) * 2.3, cells: Int32Array.from(cells) };
    const energy = new Float32Array(CELLS), light = new Float32Array(CELLS);
    for (const i of cells) {
      const c = i % COLS, r = (i - c) / COLS;
      energy[i] = energyAt(result, lum[i], c + 0.5, r + 0.5, i);
      light[i] = lightAt(result, lum[i], c + 0.5, r + 0.5);
      if (lum[i] > 0.5 && hash(i, salt ^ 0x5bd1) < 0.05) speck[i] = 1;
    }
    const sorted = cells.map(i => energy[i]).sort((a, b) => a - b), at = p => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
    result.energy = energy; result.light = light; result.thresholds = SHARE.map(at);
    result.gain = Math.max(0.35, (result.thresholds[2] - at(0.25)) * 1.35);
    // Sparse, faint background segments: the quiet signal around the mark in the still frame.
    result.noise = [];
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
      const i = r * COLS + c;
      if (logo[i] || hash(i, salt ^ 0x9e37) > 0.012) continue;
      const length = 2 + Math.floor(hash(i, salt ^ 0x2c1b) * 9);
      result.noise.push([c, r, Math.min(ROWS, r + length), hash(i, salt ^ 0x7f4a) < 0.35 ? 1 : 0]);
      r += length;
    }
    // Fixed candidate lattice: the same bright regions recur, so labels and boxes are stable.
    const integral = new Float64Array((COLS + 1) * (ROWS + 1));
    for (let r = 0; r < ROWS; r++) {
      let row = 0;
      for (let c = 0; c < COLS; c++) { row += lum[r * COLS + c]; integral[(r + 1) * (COLS + 1) + c + 1] = integral[r * (COLS + 1) + c + 1] + row; }
    }
    result.candidates = [];
    BOXES.forEach(([bw2, bh2], kind) => {
      for (let r = 0; r + bh2 <= ROWS; r += 3) for (let c = 0; c + bw2 <= COLS; c += 2) {
        const mean = boxSum(integral, c, r, bw2, bh2) / (bw2 * bh2);
        if (mean >= MIN_MEAN[kind]) result.candidates.push({ c, r, w: bw2, h: bh2, mean, kind });
      }
    });
    return result;
  }
  function nodeAt(g, cf, rf) { return clamp(0.5 + 0.9 * noise(cf * 0.21 + g.ox, rf * 0.105 + g.oy), 0, 1); }
  function energyAt(g, coverage, cf, rf, index) { const node = nodeAt(g, cf, rf); return coverage * (0.25 + 0.75 * node * node) + (hash(index, g.salt) - 0.5) * 0.06; }
  // The mark dims towards its lower edge, as in a scanned signal fading out.
  function lightAt(g, coverage, cf, rf) {
    const span = Math.max(1, g.bounds.r1 - g.bounds.r0);
    return coverage * (0.7 + 0.3 * nodeAt(g, cf, rf)) * (1 - 0.42 * clamp((rf - g.bounds.r0) / span, 0, 1));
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
    const properties = {
      '--brand-signal-background': 'linear-gradient(' + palette.background.join(',') + ')', '--brand-signal-text': palette.text, '--brand-signal-muted': palette.muted,
      '--brand-signal-detect': palette.detect, '--brand-signal-tag-text': palette.tag
    };
    for (const [key, value] of Object.entries(properties)) element.style.setProperty(key, value);
    let salt = 7 + index * 131;
    for (const char of brand) salt = Math.imul(salt ^ char.charCodeAt(0), 16777619) >>> 0;
    return {
      element, brand, palette, canvas, created, layer, tags, properties, salt, context: canvas.getContext('2d'),
      width: 0, height: 0, ratio: 1, gradient: null, grid: null, state: 'loading', token: 0,
      tier: new Uint8Array(CELLS), level: new Uint8Array(CELLS), field: new Uint8Array(CELLS), fieldOn: false,
      lens: { list: new Int32Array(CELLS), tier: new Uint8Array(CELLS), level: new Uint8Array(CELLS), top: new Float32Array(CELLS), bottom: new Float32Array(CELLS), speck: new Uint8Array(CELLS), field: new Uint8Array(CELLS) },
      passes: [], boxes: [], active: false, touch: null, cell: null, quantum: '', dirty: true, still: false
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

  // One scan pass: a front sweeps the whole card in SWEEP of the duration and lights every column it reaches;
  // that field then fades while noise-driven nodes travel down through the mark behind the front.
  function passFrames(card) {
    return card.passes.map(pass => {
      const s = clamp(pass.time / config.duration, 0, 1);
      return {
        s, x: pass.x, y: pass.y, front: -0.08 + 1.16 * Math.min(1, s / SWEEP),
        envelope: smooth(0, 0.06, s) * (1 - smooth(0.62, 1, s)) * pass.fade,
        field: smooth(0, 0.04, s) * (1 - smooth(SWEEP, 1, s)) * pass.fade * Math.min(1, config.intensity)
      };
    });
  }
  function activation(passes, cf, rf) {
    const v = rf / ROWS;
    let a = 0;
    for (const p of passes) {
      if (p.envelope <= 0) continue;
      const d = v - p.front, band = d > 0 ? Math.exp(-(d * d) / 0.0036) : Math.exp(-(d * d) / 0.12);
      if (band < 0.01) continue;
      const n = Math.pow(clamp(noise(cf * 0.19 + p.x, rf * 0.085 - p.s * 2.6 + p.y) * 1.5 + 0.55, 0, 1), 1.5);
      a = Math.max(a, p.envelope * band * n);
    }
    return a;
  }
  function fieldAt(passes, cf, rf) {
    const v = rf / ROWS;
    let f = 0;
    for (const p of passes) {
      if (p.field <= 0) continue;
      const d = p.front - v;
      if (d < -0.012) continue;
      const edge = clamp((d + 0.012) / 0.024, 0, 1), glow = d < 0.08 ? 1 + (0.08 - d) * 7 : 1;
      const n = 0.55 + 0.45 * noise(cf * 0.31 + p.y, rf * 0.05 - p.s * 3 + p.x);
      f = Math.max(f, p.field * edge * n * glow);
    }
    return f < 0.18 ? 0 : f < 0.45 ? 1 : f < 0.8 ? 2 : 3;
  }
  function frameState(card) {
    const g = card.grid;
    if (!card.passes.length) {
      if (card.still) return;
      for (const i of g.cells) { card.tier[i] = tierOf(g.energy[i], g.thresholds); card.level[i] = levelOf(g.light[i]); }
      card.fieldOn = false; card.still = true; return;
    }
    const passes = passFrames(card), gain = g.gain * config.intensity, lift = 0.95 * config.intensity;
    for (const i of g.cells) {
      const c = i % COLS, r = (i - c) / COLS, a = activation(passes, c + 0.5, r + 0.5);
      card.tier[i] = tierOf(g.energy[i] + a * gain, g.thresholds);
      card.level[i] = levelOf(g.light[i] + a * lift);
    }
    card.fieldOn = passes.some(p => p.field > 0);
    if (card.fieldOn) for (let i = 0; i < CELLS; i++) {
      if (g.logo[i]) { card.field[i] = 0; continue; }
      const c = i % COLS, r = (i - c) / COLS;
      card.field[i] = fieldAt(passes, c + 0.5, r + 0.5);
    }
    card.still = false;
  }

  // Lens: re-sample the coverage map around the frame centre at `zoom` and evaluate the same frame state there,
  // so the enlarged mark is drawn on the card's own fixed column grid and stays in sync with the main canvas.
  function lensLayer(card, rect, centre) {
    const g = card.grid, L = card.lens, zoom = config.zoom, passes = card.passes.length ? passFrames(card) : null;
    const gain = g.gain * config.intensity, lift = 0.95 * config.intensity, offsets = [1.5 / SX, 4.5 / SX, 7.5 / SX];
    const c0 = Math.max(0, Math.floor(rect.c)), c1 = Math.min(COLS - 1, Math.ceil(rect.c + rect.w) - 1);
    const r0 = Math.max(0, Math.floor(rect.r)), r1 = Math.min(ROWS - 1, Math.ceil(rect.r + rect.h) - 1);
    let count = 0;
    for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) {
      const i = r * COLS + c, sc = centre.c + (c + 0.5 - centre.c) / zoom, sr = centre.r + (r + 0.5 - centre.r) / zoom;
      L.field[i] = 0;
      let total = 0, first = -1, final = -1;
      for (let sy = 0; sy < SY; sy++) {
        const fy = Math.floor((centre.r + (r + (sy + 0.5) / SY - centre.r) / zoom) * SY);
        let row = 0;
        if (fy >= 0 && fy < GH) for (const offset of offsets) {
          const fx = Math.floor((centre.c + (c + offset - centre.c) / zoom) * SX);
          if (fx >= 0 && fx < GW) row += g.fine[fy * GW + fx];
        }
        row /= 255 * offsets.length; total += row;
        if (row > 0.2) { if (first < 0) first = sy; final = sy; }
      }
      const coverage = total / SY;
      if (coverage < 0.1 || first < 0) { if (passes) L.field[i] = fieldAt(passes, sc, sr); continue; }
      const a = passes ? activation(passes, sc, sr) : 0;
      L.tier[i] = Math.min(3, tierOf(energyAt(g, coverage, sc, sr, i) + a * gain, g.thresholds) + 1);
      L.level[i] = Math.min(4, levelOf(lightAt(g, coverage, sc, sr) + a * lift) + 1);
      L.top[i] = first / SY; L.bottom[i] = (final + 1) / SY;
      const source = clamp(Math.floor(sr), 0, ROWS - 1) * COLS + clamp(Math.floor(sc), 0, COLS - 1);
      L.speck[i] = g.speck[source];
      L.list[count++] = i;
    }
    return { list: L.list, count, tier: L.tier, level: L.level, top: L.top, bottom: L.bottom, speck: L.speck, field: passes ? L.field : null, range: [c0, c1, r0, r1] };
  }

  // Batched drawing: scan field, then a continuous thin base line per column, then rounded bars for the
  // two thick tiers, then specks. Runs merge down each column; at most a few dozen strokes per layer.
  function drawLayer(ctx, card, L, widthScale, zoom) {
    const cw = card.width / COLS, ch = card.height / ROWS, floor = 0.5 / card.ratio / zoom, palette = card.palette, paths = new Map();
    const path = key => { let p = paths.get(key); if (!p) { p = new Path2D(); paths.set(key, p); } return p; };
    const widthOf = tier => Math.max(TIERS[tier] * cw * widthScale, floor);
    if (L.field) {
      const [c0, c1, r0, r1] = L.range;
      for (let c = c0; c <= c1; c++) {
        const x = (c + 0.5) * cw;
        let runLevel = 0, start = 0;
        for (let r = r0; r <= r1 + 1; r++) {
          const level = r <= r1 ? L.field[r * COLS + c] : 0;
          if (level === runLevel) continue;
          if (runLevel) { const p = path('f' + runLevel); p.moveTo(x, start * ch); p.lineTo(x, r * ch); }
          runLevel = level; start = r;
        }
      }
    }
    const base = { key: -1 }, bar = { key: -1 };
    const flushBase = () => { if (base.key >= 0) { const p = path('b' + base.key); p.moveTo(base.x, base.top); p.lineTo(base.x, base.bottom); } base.key = -1; };
    const flushBar = () => {
      if (bar.key >= 0) {
        const inset = Math.min(widthOf(Math.floor(bar.key / 5)) / 2, (bar.bottom - bar.top) / 2 - 0.005), p = path('r' + bar.key);
        p.moveTo(bar.x, bar.top + inset); p.lineTo(bar.x, bar.bottom - inset);
      }
      bar.key = -1;
    };
    const extend = (run, key, flush, c, r, x, y0, y1, top, bottom) => {
      if (key === run.key && c === run.c && r === run.r + 1 && run.open && top === 0) { run.bottom = y1; run.r = r; run.open = bottom === 1; return; }
      flush(); Object.assign(run, { key, c, r, x, top: y0, bottom: y1, open: bottom === 1 });
    };
    const specks = [];
    for (let k = 0; k < L.count; k++) {
      const i = L.list[k], c = i % COLS, r = (i - c) / COLS, tier = L.tier[i], level = L.level[i];
      const x = (c + 0.5) * cw, top = L.top[i], bottom = L.bottom[i], y0 = (r + top) * ch, y1 = (r + bottom) * ch;
      extend(base, Math.min(tier, 1) * 5 + level, flushBase, c, r, x, y0, y1, top, bottom);
      if (tier >= 2) extend(bar, tier * 5 + level, flushBar, c, r, x, y0, y1, top, bottom); else flushBar();
      if (L.speck[i] && tier >= 1) specks.push(x, (r + 0.5) * ch);
    }
    flushBase(); flushBar();
    for (const [prefix, cap] of [['f', 'butt'], ['b', 'butt'], ['r', 'round']]) for (const [key, p] of paths) {
      if (key[0] !== prefix) continue;
      const value = Number(key.slice(1)), tier = prefix === 'f' ? 1 : Math.floor(value / 5);
      ctx.lineWidth = widthOf(tier); ctx.lineCap = cap;
      ctx.strokeStyle = prefix === 'f' ? palette.field[value - 1] : palette.levels[value % 5];
      ctx.stroke(p);
    }
    if (specks.length) {
      const size = Math.max(TIERS[1] * cw * widthScale * 1.25, 1 / card.ratio), p = new Path2D();
      for (let k = 0; k < specks.length; k += 2) p.rect(specks[k] - size / 2, specks[k + 1] - size / 2, size, size);
      ctx.fillStyle = palette.speck; ctx.fill(p);
    }
  }
  function drawNoise(ctx, card) {
    const cw = card.width / COLS, ch = card.height / ROWS, width = Math.max(TIERS[0] * cw, 0.5 / card.ratio), paths = [new Path2D(), new Path2D()];
    for (const [c, r0, r1, level] of card.grid.noise) { paths[level].moveTo((c + 0.5) * cw, r0 * ch); paths[level].lineTo((c + 0.5) * cw, r1 * ch); }
    ctx.lineWidth = width; ctx.lineCap = 'butt';
    paths.forEach((p, level) => { ctx.strokeStyle = card.palette.field[level]; ctx.stroke(p); });
  }
  // Frames grow from their top-left corner, where the coordinate tag sits, and collapse back to it.
  function frameRect(card, box) {
    const cw = card.width / COLS, ch = card.height / ROWS, scale = easeOut(box.grow);
    return { x: box.rect.c * cw, y: box.rect.r * ch, w: box.rect.w * cw * scale, h: box.rect.h * ch * scale, cx: (box.rect.c + box.rect.w / 2) * cw, cy: (box.rect.r + box.rect.h / 2) * ch };
  }
  function drawLens(ctx, card, box, rect) {
    if (rect.w < 0.5 || rect.h < 0.5) return;
    const cw = card.width / COLS, ch = card.height / ROWS;
    ctx.save();
    ctx.beginPath(); ctx.rect(rect.x, rect.y, rect.w, rect.h); ctx.clip();
    ctx.globalAlpha = box.alpha;
    ctx.fillStyle = card.gradient; ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    const layer = lensLayer(card, { c: rect.x / cw, r: rect.y / ch, w: rect.w / cw, h: rect.h / ch }, { c: box.rect.c + box.rect.w / 2, r: box.rect.r + box.rect.h / 2 });
    drawLayer(ctx, card, layer, 1.1, 1);
    ctx.restore();
  }
  function drawFrames(ctx, card, shown) {
    // A 1 CSS px border (2 device px at most) snapped to the device grid stays crisp at every pixel ratio.
    const ratio = card.ratio, snap = value => Math.round(value * ratio) / ratio, line = Math.max(1, Math.round(ratio * 0.75)) / ratio, half = line / 2;
    ctx.strokeStyle = ctx.fillStyle = card.palette.detect;
    ctx.lineWidth = line; ctx.lineCap = 'butt';
    if (config.links) for (let k = 1; k < shown.length; k++) {
      // Each link leaves the previous frame from its centre and lands on the next frame's top-left corner.
      const [a, ra] = shown[k - 1], [b, rb] = shown[k], dx = rb.x - ra.cx, dy = rb.y - ra.cy;
      if (rb.x >= ra.x && rb.x <= ra.x + ra.w && rb.y >= ra.y && rb.y <= ra.y + ra.h) continue;
      const exit = Math.min(dx ? ra.w / 2 / Math.abs(dx) : Infinity, dy ? ra.h / 2 / Math.abs(dy) : Infinity);
      if (!(exit < 1)) continue;
      ctx.globalAlpha = Math.min(a.alpha, b.alpha);
      ctx.beginPath(); ctx.moveTo(ra.cx + dx * exit, ra.cy + dy * exit); ctx.lineTo(rb.x, rb.y); ctx.stroke();
    }
    const dot = card.width < 220 ? 2 : 3;
    for (const [box, rect] of shown) {
      ctx.globalAlpha = box.alpha;
      const x = snap(rect.x), y = snap(rect.y), w = snap(rect.x + rect.w) - x, h = snap(rect.y + rect.h) - y;
      if (w > line && h > line) ctx.strokeRect(x + half, y + half, w - 2 * half, h - 2 * half);
      for (const [px, py] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) ctx.fillRect(snap(px - dot / 2), snap(py - dot / 2), dot, dot);
    }
    ctx.globalAlpha = 1;
  }
  function paintTags(card, shown) {
    const used = new Set(), cw = card.width / COLS, ch = card.height / ROWS;
    for (const [box, rect] of shown) {
      const tag = card.tags[box.tag];
      used.add(box.tag);
      const text = Math.round(box.target.c * cw) + ', ' + Math.round(box.target.r * ch);
      if (tag.hidden) tag.hidden = false;
      if (tag.textContent !== text) { tag.textContent = text; box.tagWidth = tag.offsetWidth || 0; }
      const x = clamp(rect.x, 0, Math.max(0, card.width - (box.tagWidth || 0)));
      tag.style.transform = 'translate(' + x.toFixed(2) + 'px,' + rect.y.toFixed(2) + 'px)';
      tag.style.opacity = box.alpha.toFixed(3);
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
      drawNoise(ctx, card);
      drawLayer(ctx, card, { list: card.grid.cells, count: card.grid.cells.length, tier: card.tier, level: card.level, top: card.grid.top, bottom: card.grid.bottom, speck: card.grid.speck, field: card.fieldOn ? card.field : null, range: [0, COLS - 1, 0, ROWS - 1] }, 1, 1);
      for (const box of [...card.boxes].sort((a, b) => a.slot - b.slot)) if (box.alpha > 0.002) shown.push([box, frameRect(card, box)]);
      for (const [box, rect] of shown) drawLens(ctx, card, box, rect);
      drawFrames(ctx, card, shown);
    }
    paintTags(card, shown);
  }

  // Detection reads the original coverage table only, so frames never chase the animated noise.
  function detect(card) {
    const g = card.grid, picks = [], mc = card.cell.qc * 2 + 1, mr = card.cell.qr * 3 + 1.5;
    const overlap = (a, b) => Math.max(0, Math.min(a.c + a.w, b.c + b.w) - Math.max(a.c, b.c)) * Math.max(0, Math.min(a.r + a.h, b.r + b.h) - Math.max(a.r, b.r));
    for (let slot = 0; slot < config.boxes; slot++) {
      const sigma = slot ? 16 : 10, reach = REACH[slot ? 1 : 0];
      let best = null, score = 0;
      for (const k of g.candidates) {
        if (picks.some(p => overlap(p, k) > 0.08 * Math.min(p.w * p.h, k.w * k.h))) continue;
        const dx = (mc - clamp(mc, k.c, k.c + k.w)) * 1.5, dy = mr - clamp(mr, k.r, k.r + k.h);
        // Only regions within reach of the pointer are detected: away from the mark, no frames appear.
        if (dx * dx + dy * dy > reach * reach) continue;
        const ox = (k.c + k.w / 2 - mc) * 1.5, oy = k.r + k.h / 2 - mr;
        let value = Math.pow(k.mean, 1.5) * SIZE_BONUS[k.kind] * Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma)) * Math.exp(-(ox * ox + oy * oy) / 3200);
        if (card.boxes.some(box => box.alive && box.target.c === k.c && box.target.r === k.r && box.target.w === k.w && box.target.h === k.h)) value *= 1.06;
        if (value > score) { score = value; best = k; }
      }
      if (!best) break;
      picks.push(best);
    }
    assign(card, picks);
  }
  // Reuse existing frames along the shortest total path, so quantised updates morph instead of re-spawning.
  function assign(card, picks) {
    const existing = card.boxes, n = Math.max(picks.length, existing.length), order = [...Array(n).keys()];
    const distance = (a, b) => Math.hypot((a.c - b.c) * 1.5, a.r - b.r) + Math.hypot((a.c + a.w - b.c - b.w) * 1.5, a.r + a.h - b.r - b.h);
    let best = order, cost = Infinity;
    (function permute(list, k) {
      if (k === list.length) {
        let total = 0;
        for (let i = 0; i < picks.length; i++) total += list[i] < existing.length ? distance(picks[i], existing[list[i]].target) : 60;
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
      Object.assign(box, { slot, target: { c: pick.c, r: pick.r, w: pick.w, h: pick.h, mean: pick.mean }, alive: true });
      next.push(box);
    });
    for (const box of existing) if (!reused.has(box)) { box.alive = false; if (quick) box.alpha = box.grow = 0; next.push(box); }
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
      if (box.alive) { box.grow = quick ? 1 : Math.min(1, box.grow + dt / GROW); box.alpha = quick ? 1 : Math.min(1, box.alpha + dt / 0.06); }
      else { box.grow = quick ? 0 : Math.max(0, box.grow - dt / SHRINK); box.alpha = quick ? 0 : Math.min(box.alpha, easeOut(box.grow)); }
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
    // Quantise first: inside one 2 × 3 cell block the candidate set cannot change, so a still pointer keeps still frames.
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
    for (const box of card.boxes) { box.alive = false; if (media.matches) box.alpha = box.grow = 0; }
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
    // Touch is a press, not simulated hover: the press starts the scan, lifting or cancelling releases the frames.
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
        let field = 0;
        if (card.grid) {
          for (const i of card.grid.cells) { tiers[card.tier[i]]++; levels[card.level[i]]++; }
          if (card.fieldOn) for (let i = 0; i < CELLS; i++) if (card.field[i]) field++;
        }
        return {
          brand: card.brand, state: card.state, lines: card.grid ? card.grid.cells.length : 0, bounds: card.grid ? { ...card.grid.bounds } : null,
          tiers, levels, field, passes: card.passes.length, active: card.active, animating: frame !== 0,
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
