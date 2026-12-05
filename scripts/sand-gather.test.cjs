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
  function run(ms = 16, count = 400) { let now = 0; for (let i = 0; i < count && frames.size; i++) { now += ms; const [key, fn] = frames.entries().next().value; frames.delete(key); fn(now); } }
  return { mount: context.mountSandGather, root, frames, resources, media, window, document, run };
}

test('sand instances start still, gather on press and release resources', () => {
  const env = environment(), a = env.root(), b = env.root();
  const first = env.mount(a), second = env.mount(b);
  assert.equal(env.frames.size, 0, 'no idle animation');
  first.update({ depth: 1.6, blow: 0, theme: 'light', count: 20000 });
  assert.equal(first.getConfig().depth, 1.6); assert.equal(second.getConfig().depth, 1);
  assert.equal(env.frames.size, 0, 'parameter updates do not start playback');
  let state; a.addEventListener('gatherstate', event => { state = event.detail; });
  a.emit('pointerenter'); assert.equal(env.frames.size, 1, 'real hover blows sand');
  a.emit('pointerleave'); env.run(); assert.equal(env.frames.size, 0, 'hover eases back and stops');
  a.emit('pointerdown'); a.emit('pointerup');
  assert.equal(state.index, 1); assert.equal(state.moving, true);
  env.run(); assert.equal(state.moving, false); assert.equal(env.frames.size, 0, 'transition ends and stops');
  a.emit('keydown', { key: 'Enter' }); env.run(); assert.equal(state.index, 2);
  a.emit('pointerdown'); a.emit('pointermove', { clientX: 420 }); a.emit('pointerup'); env.run();
  assert.equal(state.index, 2, 'a drag rotates instead of turning the page');
  first.reset(); assert.equal(first.getConfig().theme, 'light'); assert.equal(first.getConfig().depth, 1); assert.equal(state.index, 0);
  assert.equal(env.frames.size, 0);
  second.next(); first.destroy(); assert.equal(env.frames.size, 1);
  a.emit('pointerenter'); assert.equal(env.frames.size, 1, 'destroyed instance has no listeners');
  env.window.emit('blur'); assert.equal(env.frames.size, 0);
  second.destroy(); assert.equal(env.resources.deleted, 8);
});

test('cover exits, cancellation, reduced motion and invalid values leave nothing running', () => {
  const env = environment(), root = env.root(true), effect = env.mount(root);
  root.dataset.cover = 'true';
  root.emit('pointerenter', { pointerType: 'touch' }); assert.equal(env.frames.size, 0, 'touch does not hover');
  root.emit('pointerenter'); assert.equal(env.frames.size, 1);
  root.emit('pointerleave'); assert.equal(env.frames.size, 0, 'cover leave returns to rest at once');
  effect.next(); root.emit('pointercancel'); assert.equal(env.frames.size, 0);
  env.media.matches = true; env.media.emit('change');
  effect.next(); assert.equal(env.frames.size, 0, 'reduced motion swaps pictures directly');
  root.emit('pointerenter'); env.run(); assert.equal(env.frames.size, 0);
  effect.update({ pictures: ['none', 'bogus', 'none', 'none'], color: 'invalid', depth: Infinity, count: 1e9, logo: 'javascript:alert(1)', travel: 'teleport' });
  const config = effect.getConfig();
  assert.deepEqual([...config.pictures], ['logo', 'none', 'none', 'none']);
  assert.equal(config.color, '#f2f0ea'); assert.equal(config.depth, 1); assert.equal(config.count, 160000);
  assert.equal(config.logo, ''); assert.equal(config.travel, 'swarm');
  effect.show(3); effect.destroy();
});
