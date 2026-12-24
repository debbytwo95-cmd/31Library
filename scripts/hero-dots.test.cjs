const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

class Events {
  constructor() { this.events = new Map(); }
  addEventListener(type, handler) { if (!this.events.has(type)) this.events.set(type, new Set()); this.events.get(type).add(handler); }
  removeEventListener(type, handler) { this.events.get(type)?.delete(handler); }
  emit(type, event = {}) { for (const handler of this.events.get(type) || []) handler(event); }
  count() { return [...this.events.values()].reduce((sum, handlers) => sum + handlers.size, 0); }
}
function environment({ reduced = false, coarse = false, width = 880, height = 520 } = {}) {
  const root = new Events(), scroller = new Events(), window = new Events(), document = new Events();
  const motion = Object.assign(new Events(), { matches: reduced }), fine = Object.assign(new Events(), { matches: !coarse });
  const hooks = {}, observers = {}, jobs = new Map();
  let now = 0, id = 0, drawing = [], paints = 0;
  const context = {
    setTransform() {}, beginPath() {},
    clearRect() { drawing = []; paints++; },
    arc(x, y, radius) { this.point = [x, y, radius]; },
    fill() { drawing.push([...this.point, this.fillStyle]); }
  };
  const canvas = { getContext: () => context };
  root.getBoundingClientRect = () => ({ left: 10, top: 20, width, height });
  root.closest = () => scroller;
  document.hidden = false;
  const source = fs.readFileSync('src/composables/useHeroDots.js', 'utf8')
    .replace(/^import .*from 'vue';\r?\n/, '')
    .replace('export function useHeroDots', 'function useHeroDots');
  const sandbox = vm.createContext({
    window, document, Math, devicePixelRatio: 1, performance: { now: () => now },
    onMounted: fn => { hooks.mount = fn; }, onBeforeUnmount: fn => { hooks.destroy = fn; },
    matchMedia: query => query.includes('reduced-motion') ? motion : fine,
    requestAnimationFrame: fn => { jobs.set(++id, fn); return id; }, cancelAnimationFrame: id => jobs.delete(id),
    ResizeObserver: class { constructor(callback) { observers.resize = this; this.callback = callback; } observe() {} disconnect() { this.disconnected = true; } },
    IntersectionObserver: class { constructor(callback) { observers.intersection = this; this.callback = callback; } observe() {} disconnect() { this.disconnected = true; } }
  });
  vm.runInContext(source + '\nuseHeroDots(rootRef, canvasRef);', Object.assign(sandbox, { rootRef: { value: root }, canvasRef: { value: canvas } }));
  hooks.mount();
  return {
    root, scroller, window, document, motion, fine, observers, jobs,
    snapshot: () => JSON.stringify(drawing), points: () => drawing.map(point => [...point]), paints: () => paints,
    pump(ms) { for (let elapsed = 0; elapsed < ms; elapsed += 16) { now += 16; const pending = [...jobs.values()]; jobs.clear(); pending.forEach(fn => fn(now)); } },
    destroy: hooks.destroy
  };
}

test('idle magnetic pockets gather locally and travel without input, including on touch devices', () => {
  for (const coarse of [false, true]) {
    const env = environment({ coarse });
    const initial = env.points();
    env.pump(1600);
    const gathered = env.points();
    const travelled = gathered.map((point, index) => ({
      distance: Math.hypot(point[0] - initial[index][0], point[1] - initial[index][1]),
      alpha: Number(initial[index][3].match(/,([^,]+)\)$/)[1])
    })).filter(point => point.alpha > .08).map(point => point.distance).sort((a, b) => a - b);
    assert.ok(travelled.length > 100, 'a substantial visible dot field');
    assert.ok(travelled[Math.floor(travelled.length / 2)] > 4, 'visible dots travel several pixels without input, not just subpixel flicker');
    assert.ok(Math.max(...travelled) < 30, 'local attraction stays within a little over one grid cell');
    const columns = initial.findIndex(point => point[1] !== initial[0][1]);
    const compressed = gathered.filter((point, index) => index % columns < columns - 1
      && Math.hypot(point[0] - gathered[index + 1][0], point[1] - gathered[index + 1][1]) < 21);
    assert.ok(compressed.length > 25, 'pockets gently compress the grid rather than translating full rows');
    const quiet = gathered.filter((point, index) => initial[index][0] > 390 && initial[index][0] < 490 && initial[index][1] < 35);
    for (const point of quiet) {
      const index = gathered.indexOf(point);
      assert.ok(Math.hypot(point[0] - initial[index][0], point[1] - initial[index][1]) < 1, 'distant grid stays still, with no whole-surface sine wave');
    }
    const centroid = points => {
      const left = points.filter(point => point[0] < 440);
      const alpha = point => Number(point[3].match(/,([^,]+)\)$/)[1]);
      return left.reduce((sum, point) => sum + point[1] * alpha(point), 0) / left.reduce((sum, point) => sum + alpha(point), 0);
    };
    env.pump(2400);
    assert.ok(Math.abs(centroid(env.points()) - centroid(initial)) > 35, 'the visible pocket travels, instead of only blinking in place');
    assert.equal(env.jobs.size, 1, 'one ambient loop, with no simulated pointer');
    env.destroy();
    assert.equal(env.jobs.size, 0);
  }
});

test('overlapping attraction and rapid pointer movement keep the grid smooth and unfolded', () => {
  for (const width of [390, 880, 1440]) {
    const env = environment({ width });
    const grid = env.points(), columns = grid.findIndex(point => point[1] !== grid[0][1]);
    const checkShape = () => {
      const points = env.points();
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        assert.ok(p.slice(0, 3).every(Number.isFinite));
        assert.equal(p[2], 1, 'attraction changes position and opacity, not dot size');
        for (const next of [i % columns < columns - 1 ? i + 1 : -1, i + columns < points.length ? i + columns : -1]) {
          if (next < 0) continue;
          const q = points[next], gap = Math.hypot(q[0] - p[0], q[1] - p[1]);
          assert.ok(gap >= 16.5 && gap <= 27.5, `neighbor spacing stays regular at ${width}px: ${gap.toFixed(2)}px`);
        }
        if (i % columns < columns - 1 && i + columns + 1 < points.length) {
          const right = points[i + 1], down = points[i + columns];
          const area = (right[0] - p[0]) * (down[1] - p[1]) - (right[1] - p[1]) * (down[0] - p[0]);
          assert.ok(area > 270, 'grid cells keep their orientation and do not pinch into a point');
        }
      }
    };
    // The pointer sits directly over the ambient field, then crosses and reverses.
    const positions = [[.17, .5], [.17, .5], [.17, .5], [.83, .5], [.5, .3], [.17, .72], [.17, .5]];
    for (const [x, y] of positions) {
      env.root.emit('pointermove', { pointerType: 'mouse', clientX: 10 + width * x, clientY: 20 + 520 * y });
      for (let frame = 0; frame < 5; frame++) { env.pump(96); checkShape(); }
    }
    env.root.emit('pointerleave');
    for (let frame = 0; frame < 5; frame++) { env.pump(96); checkShape(); }
    env.destroy();
  }
});

test('real hover adds local deformation and leaving returns to the continuing ambient field', () => {
  const control = environment(), interactive = environment();
  interactive.root.emit('pointermove', { pointerType: 'mouse', clientX: 270, clientY: 280 });
  control.pump(800); interactive.pump(800);
  assert.notEqual(interactive.snapshot(), control.snapshot());
  const rest = control.points(), pulled = interactive.points();
  let attracted = 0;
  for (let i = 0; i < rest.length; i++) {
    const dx = pulled[i][0] - rest[i][0], dy = pulled[i][1] - rest[i][1];
    if (Math.hypot(dx, dy) > 1) {
      assert.ok(dx * (260 - rest[i][0]) + dy * (260 - rest[i][1]) > 0, 'hover pulls dots toward the pointer, not away');
      attracted++;
    }
  }
  assert.ok(attracted > 30, 'hover visibly attracts a local group');
  interactive.root.emit('pointerleave');
  control.pump(2000); interactive.pump(2000);
  assert.equal(interactive.snapshot(), control.snapshot(), 'pointer spring returns to the same live wave phase');
  control.destroy(); interactive.destroy();
});

test('a visible but unfocused hero keeps flowing and clears stale hover', () => {
  const control = environment(), preview = environment();
  preview.root.emit('pointermove', { pointerType: 'mouse', clientX: 270, clientY: 280 });
  control.pump(400); preview.pump(400);
  assert.notEqual(preview.snapshot(), control.snapshot());
  preview.window.emit('blur');
  const before = preview.snapshot();
  control.pump(1600); preview.pump(1600);
  assert.notEqual(preview.snapshot(), before, 'window blur does not pause a visible background');
  assert.equal(preview.snapshot(), control.snapshot(), 'blur clears only the pointer field');
  preview.window.emit('focus');
  assert.equal(preview.jobs.size, 1, 'focus does not create a duplicate animation loop');
  control.destroy(); preview.destroy();
});

test('reduced motion is static and hidden or offscreen heroes pause and resume', () => {
  const reduced = environment({ reduced: true });
  const still = reduced.snapshot();
  reduced.root.emit('pointermove', { pointerType: 'mouse', clientX: 270, clientY: 280 });
  reduced.pump(500);
  assert.equal(reduced.snapshot(), still);
  assert.equal(reduced.jobs.size, 0);
  reduced.destroy();
  const env = environment();
  for (const [pause, resume] of [
    [() => env.observers.intersection.callback([{ isIntersecting: false }]), () => env.observers.intersection.callback([{ isIntersecting: true }])],
    [() => { env.document.hidden = true; env.document.emit('visibilitychange'); }, () => { env.document.hidden = false; env.document.emit('visibilitychange'); }],
    [() => { env.motion.matches = true; env.motion.emit('change'); }, () => { env.motion.matches = false; env.motion.emit('change'); }]
  ]) {
    pause(); const paints = env.paints(); env.pump(500);
    assert.equal(env.paints(), paints); assert.equal(env.jobs.size, 0);
    resume(); env.pump(100); assert.ok(env.paints() > paints); assert.equal(env.jobs.size, 1);
  }
  env.destroy();
  for (const events of [env.root, env.scroller, env.window, env.document, env.motion, env.fine]) assert.equal(events.count(), 0);
  assert.ok(env.observers.resize.disconnected && env.observers.intersection.disconnected);
});
