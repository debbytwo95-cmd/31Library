const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function environment(reduced = false) {
  class Element extends EventTarget {
    constructor() { super(); this.dataset = {}; this.attributes = {}; this.clientWidth = 600; this.clientHeight = 360; }
    setAttribute(key, value) { this.attributes[key] = value; }
    getBoundingClientRect() { return { left: 0, top: 0, width: 600, height: 360 }; }
    emit(type, values = {}) { const event = new Event(type); Object.assign(event, { pointerId: 1, pointerType: 'mouse', clientX: 300, clientY: 180, button: 0 }, values); this.dispatchEvent(event); }
  }
  // A bright square in the middle of the raster gives the sampler a real picture.
  const pixels = new Uint8ClampedArray(256 * 256 * 4);
  for (let y = 80; y < 176; y++) for (let x = 80; x < 176; x++) pixels.set([255, 255, 255, 255], (y * 256 + x) * 4);
  const frames = new Map(), resources = { deleted: 0, draws: 0 }, media = new Element(), document = new Element(), window = new Element();
  media.matches = reduced; let id = 0;
  const drawing = new Proxy({ measureText: text => ({ width: text.length * 6 }), getImageData: () => ({ data: pixels }), createRadialGradient: () => ({ addColorStop() {} }) },
    { get(target, key) { return target[key] || (() => {}); }, set(target, key, value) { target[key] = value; return true; } });
  const gl = new Proxy({
    createShader: () => ({}), createProgram: () => ({}), createBuffer: () => ({}), getShaderParameter: () => true, getProgramParameter: () => true, getAttribLocation: () => 0,
    drawArrays() { resources.draws++; }, deleteBuffer() { resources.deleted++; }, deleteProgram() { resources.deleted++; }
  }, { get(target, key) { return target[key] || (() => {}); } });
  document.createElement = () => ({ getContext: () => drawing });
  class Image { set src(value) { this.value = value; } }
  const context = vm.createContext({ document, window, Event, CustomEvent, AbortController, console, Image, devicePixelRatio: 1, Math, JSON,
    matchMedia: () => media, performance: { now: () => 0 }, ResizeObserver: class { observe() {} disconnect() {} },
    requestAnimationFrame(fn) { frames.set(++id, fn); return id; }, cancelAnimationFrame(key) { frames.delete(key); }
  });
  vm.runInContext(fs.readFileSync('single-web/motion-lab/sand-gather/effect.js', 'utf8'), context);
  function root(fallback = false) {
    const element = new Element();
    element.querySelector = selector => selector === '.gather-points' ? { getContext: () => fallback ? null : gl, addEventListener() {} } : { getContext: () => drawing };
    return element;
  }
  function run(count = 400, ms = 16) { let now = 0; for (let i = 0; i < count && frames.size; i++) { now += ms; for (const [key, fn] of [...frames]) { frames.delete(key); fn(now); } } }
  return { mount: context.mountSandGather, root, frames, resources, media, window, document, run };
}

test('detail instances float on their own, pause off focus, gather on press and release resources', () => {
  const env = environment(), a = env.root(), b = env.root();
  const pictures = ['trio', 'orb', 'rings', 'wordmark'];
  const first = env.mount(a, { pictures }), second = env.mount(b, { pictures });
  assert.equal(env.frames.size, 2, 'each detail instance breathes without a pointer (requested idle float)');
  first.update({ depth: 1.6, float: 1.4, theme: 'light', count: 20000 });
  assert.equal(first.getConfig().depth, 1.6); assert.equal(second.getConfig().depth, 1);
  assert.equal(env.frames.size, 2, 'updates never stack frames');
  env.window.emit('blur'); assert.equal(env.frames.size, 0, 'blur pauses the float');
  env.window.emit('focus'); assert.equal(env.frames.size, 2, 'focus resumes it');
  let state; a.addEventListener('gatherstate', event => { state = event.detail; });
  a.emit('pointerdown'); a.emit('pointerup');
  assert.equal(state.index, 1); assert.equal(state.moving, true);
  env.run(300); assert.equal(state.moving, false); assert.equal(env.frames.size, 2, 'after the gather it keeps floating');
  a.emit('keydown', { key: 'Enter' }); env.run(300); assert.equal(state.index, 2);
  a.emit('pointerdown'); a.emit('pointermove', { clientX: 420 }); a.emit('pointerup'); env.run(60);
  assert.equal(state.index, 2, 'a drag rotates instead of turning the page');
  first.reset(); assert.equal(first.getConfig().theme, 'light'); assert.equal(first.getConfig().float, 1); assert.equal(state.index, 0);
  first.destroy(); env.run(2); assert.equal(env.frames.size, 1, 'only the live instance keeps a frame');
  a.emit('pointerdown'); a.emit('pointerup'); assert.equal(state.index, 0, 'destroyed instance has no listeners');
  second.destroy(); assert.equal(env.frames.size, 0); assert.equal(env.resources.deleted, 18, 'point and trail buffers plus programs');
});

test('wheel zooms within limits, releases page scroll at the edge and resets', () => {
  const env = environment(), root = env.root(), effect = env.mount(root);
  const wheel = deltaY => { const event = new Event('wheel', { cancelable: true }); Object.assign(event, { deltaY, deltaMode: 0 }); root.dispatchEvent(event); return event.defaultPrevented; };
  assert.equal(wheel(-200), true, 'zooming in captures the wheel');
  assert.ok(effect.getZoom() > 1); env.run(120); assert.equal(env.frames.size, 1, 'one frame loop, zoom eased within it');
  for (let i = 0; i < 40; i++) wheel(-240);
  assert.equal(effect.getZoom(), 3); assert.equal(wheel(-240), false, 'at the limit the page scrolls on');
  for (let i = 0; i < 60; i++) wheel(240);
  assert.equal(effect.getZoom(), .6); assert.equal(wheel(240), false);
  effect.reset(); assert.equal(effect.getZoom(), 1);
  root.dataset.cover = 'true'; assert.equal(wheel(-200), false, 'covers never zoom'); assert.equal(effect.getZoom(), 1);
  effect.destroy();
});

test('covers rest until hovered; cancellation, reduced motion and invalid values leave nothing running', () => {
  const env = environment(), root = env.root(true); root.dataset.cover = 'true';
  const effect = env.mount(root, { pictures: ['trio', 'orb', 'rings', 'wordmark'] });
  assert.equal(env.frames.size, 0, 'a cover starts still');
  root.emit('pointerenter', { pointerType: 'touch' }); assert.equal(env.frames.size, 0, 'touch does not hover');
  root.emit('pointerenter'); assert.equal(env.frames.size, 1, 'hover wakes the float');
  env.run(30); root.emit('pointerleave'); assert.equal(env.frames.size, 0, 'cover leave returns to rest at once');
  effect.next(); assert.equal(env.frames.size, 1); root.emit('pointercancel'); assert.equal(env.frames.size, 0);
  env.media.matches = true; env.media.emit('change');
  effect.next(); assert.equal(env.frames.size, 0, 'reduced motion swaps pictures directly');
  root.emit('pointerenter'); env.run(); assert.equal(env.frames.size, 0, 'reduced motion never floats');
  effect.update({ pictures: ['none', 'bogus', 'none', 'none'], color: 'invalid', depth: Infinity, count: 1e9, logo: 'javascript:alert(1)', travel: 'teleport', float: 9, line: -4, angle: 'x' });
  const config = effect.getConfig();
  assert.deepEqual([...config.pictures], ['logo', 'none', 'none', 'none']);
  assert.equal(config.color, '#f2f0ea'); assert.equal(config.depth, 1); assert.equal(config.count, 160000);
  assert.equal(config.logo, ''); assert.equal(config.travel, 'swarm');
  assert.equal(config.float, 2); assert.equal(config.line, -1); assert.equal(config.angle, 8);
  effect.update({ density: 'crowd', scan: 1, trails: 'yes', marks: 0 });
  assert.equal(effect.getConfig().density, 'sparse'); assert.equal(effect.getConfig().scan, true); assert.equal(effect.getConfig().trails, true); assert.equal(effect.getConfig().marks, false);
  effect.show(3); effect.destroy();
});

test('overlay switches draw without errors and dense trackers re-lock', () => {
  const env = environment(), root = env.root(), effect = env.mount(root);
  effect.update({ scan: true, trails: true, marks: true, density: 'dense', count: 20000 });
  env.run(120);
  effect.next(); env.run(20);
  effect.update({ density: 'sparse', tracking: false, links: true, theme: 'light' }); env.run(200);
  assert.equal(env.frames.size, 1, 'overlays never stack frame loops');
  assert.ok(env.resources.draws > 100);
  effect.destroy(); assert.equal(env.frames.size, 0);
});
