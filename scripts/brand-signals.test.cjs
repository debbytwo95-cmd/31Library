const readTestPage = require('./read-test-page.cjs');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const directory = 'single-web/motion-lab/brand-signals/';
class NodeStub extends EventTarget {
    constructor(className = '') {
        super();
        const properties = {};
        this.className = className; this.dataset = {}; this.attributes = {}; this.children = []; this.hidden = false; this.textContent = '';
        this.rect = { left: 0, top: 0, width: 300, height: 400 };
        this.style = { properties, setProperty(key, value) { properties[key] = value; }, removeProperty(key) { delete properties[key]; } };
    }
    setAttribute(key, value) { this.attributes[key] = String(value); }
    getAttribute(key) { return this.attributes[key] ?? null; }
    getBoundingClientRect() { return { ...this.rect, x: this.rect.left, y: this.rect.top }; }
    append(...nodes) { for (const node of nodes) { node.parent = this; this.children.push(node); } }
    prepend(node) { node.parent = this; this.children.unshift(node); }
    remove() { if (this.parent) this.parent.children = this.parent.children.filter(node => node !== this); }
    querySelectorAll(selector) {
        const name = selector.replace(/^\./, ''), found = [];
        const walk = node => node.children.forEach(child => { if (child.className.split(' ').includes(name)) found.push(child); walk(child); });
        walk(this); return found;
    }
    querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
    emit(type, values = {}) { const event = new Event(type); Object.assign(event, values); this.dispatchEvent(event); return event; }
}
// A 2D context whose pixel reads return a solid block with a hole, enough to exercise sampling and detection.
function context2d() {
    return new Proxy({
        createLinearGradient: () => ({ addColorStop() {} }),
        getImageData(x, y, w, h) {
            const data = new Uint8ClampedArray(w * h * 4), work = w === h;
            const [x0, x1, y0, y1] = work ? [0.25, 0.75, 0.25, 0.75] : [0.28, 0.72, 0.19, 0.61];
            for (let j = Math.floor(h * y0); j < h * y1; j++) for (let i = Math.floor(w * x0); i < w * x1; i++) {
                const hole = !work && i > w * 0.45 && i < w * 0.55 && j > h * 0.3 && j < h * 0.5;
                if (!hole) data[(j * w + i) * 4 + 3] = 255;
            }
            return { data };
        }
    }, { get(target, key) { return key in target ? target[key] : () => {}; }, set() { return true; } });
}
function canvasStub(className = '') { const node = new NodeStub(className); node.getContext = () => (node.context ||= context2d()); return node; }
function environment(reduce = false) {
    const window = new NodeStub(), document = new NodeStub(), media = new NodeStub(), frames = new Map();
    let now = 0, next = 0;
    media.matches = reduce; document.hidden = false;
    document.createElement = tag => tag === 'canvas' ? canvasStub() : new NodeStub();
    class ImageStub {
        constructor() { this.naturalWidth = 120; this.naturalHeight = 120; }
        set src(value) { this.value = value; queueMicrotask(() => (value.includes('broken') ? this.onerror : this.onload)?.()); }
        get src() { return this.value; }
    }
    const context = vm.createContext({
        window, document, Image: ImageStub, Path2D: class { moveTo() {} lineTo() {} rect() {} }, Event, CustomEvent, AbortController, console: { warn() {} },
        devicePixelRatio: 2, matchMedia: query => query.includes('reduced-motion') ? media : new NodeStub(),
        performance: { now: () => now }, ResizeObserver: class { observe() {} disconnect() {} },
        requestAnimationFrame: fn => { frames.set(++next, fn); return next; }, cancelAnimationFrame: id => frames.delete(id)
    });
    vm.runInContext(fs.readFileSync(directory + 'effect.js', 'utf8'), context);
    function tick(count = 1) { for (let i = 0; i < count; i++) { now += 16; const jobs = [...frames.values()]; frames.clear(); jobs.forEach(fn => fn(now)); } }
    function root() {
        const node = new NodeStub('library-brand-signals'), row = new NodeStub('brand-signals-row');
        node.append(row);
        for (const [brand, scheme] of [['formance', 'light'], ['xata', 'blue'], ['postqued', 'dark']]) { const card = new NodeStub('brand-signal'); card.dataset.brand = brand; card.dataset.scheme = scheme; card.append(canvasStub('brand-signal-canvas')); row.append(card); }
        return node;
    }
    return { window, document, media, frames, tick, root, mount: context.mountBrandSignals };
}
const settle = () => new Promise(resolve => setImmediate(resolve));
// Values created inside the VM have their own prototypes; compare plain data.
const plain = value => JSON.parse(JSON.stringify(value));
const logos = { formance: 'data:image/svg+xml;base64,AA', xata: 'data:image/svg+xml;base64,AB', postqued: 'broken.svg' };
const point = (card, u, v, type = 'mouse') => ({ pointerType: type, pointerId: 7, clientX: card.rect.width * u, clientY: card.rect.height * v });

test('the Vue template references only brand graphics that exist', () => {
    const html = readTestPage(directory + 'index.html');
    for (const [brand, scheme] of [['formance', 'light'], ['xata', 'blue'], ['postqued', 'dark']]) {
        assert.match(html, new RegExp('class="brand-signal" data-brand="' + brand + '" data-scheme="' + scheme + '"'));
        const file = 'assets/icons/brand-' + brand + '.svg';
        if (fs.existsSync(file)) assert.match(html, new RegExp('data-logo="[^"]*/31Library/assets/icons/brand-' + brand + '\\.svg"'), 'existing graphic resolves under the repository subpath');
        else assert.doesNotMatch(html, new RegExp('(?:data-logo|src|href)="[^"]*brand-' + brand + '\\.'), 'missing graphic is not referenced');
    }
    for (const id of ['duration', 'intensity', 'zoom', 'boxes', 'links', 'logo-status', 'reset', 'copy-code', 'copy-prompt']) assert.match(html, new RegExp('id="' + id + '"'), id);
    assert.equal((html.match(/class="brand-signal-canvas"/g) || []).length, 3);
    assert.doesNotMatch(html, /LIVE PLAYGROUND/i);
});

test('missing graphics leave empty cards and never start an idle loop', async () => {
    const env = environment(), root = env.root(), effect = env.mount(root);
    await settle();
    assert.deepEqual(plain(effect.inspect().map(item => item.state)), ['missing', 'missing', 'missing']);
    const card = root.querySelectorAll('.brand-signal')[0];
    assert.equal(card.dataset.logoState, 'missing');
    env.tick(2); assert.equal(env.frames.size, 0, 'no idle animation');
    card.emit('pointerenter', point(card, 0.5, 0.4));
    env.tick(3);
    assert.equal(effect.inspect()[0].passes, 0); assert.equal(effect.inspect()[0].boxes.length, 0);
    assert.equal(env.frames.size, 0, 'nothing to animate without lines');
    effect.destroy();
});

test('a real entry runs one downward pass and detection follows the quantised pointer', async () => {
    const env = environment(), root = env.root(), effect = env.mount(root, { logos });
    await settle();
    const states = effect.inspect();
    assert.deepEqual(plain(states.map(item => item.state)), ['ready', 'ready', 'error']);
    assert.ok(states[0].lines > 500, 'sampled into the 56 × 112 grid');
    assert.ok(states[0].tiers.every(count => count > 0), 'all four width tiers are used');
    assert.ok((states[0].tiers[0] + states[0].tiers[1]) / states[0].lines > 0.6, 'thin base lines dominate the still frame');
    env.tick(2); assert.equal(env.frames.size, 0, 'still frame without RAF');
    const [first, second] = root.querySelectorAll('.brand-signal');
    first.emit('pointerenter', point(first, 0.5, 0.4));
    let state = effect.inspect();
    assert.equal(state[0].passes, 1); assert.equal(state[1].passes, 0, 'cards are independent');
    assert.ok(state[0].boxes.length >= 1 && state[0].boxes.length <= 3);
    const boxes = plain(state[0].boxes), shared = (a, b) => Math.max(0, Math.min(a.c + a.w, b.c + b.w) - Math.max(a.c, b.c)) * Math.max(0, Math.min(a.r + a.h, b.r + b.h) - Math.max(a.r, b.r));
    assert.ok(boxes.every((a, i) => boxes.every((b, j) => i === j || shared(a, b) <= 0.08 * Math.min(a.w * a.h, b.w * b.h))), 'frames essentially do not overlap');
    first.emit('pointermove', point(first, 0.5 + 0.2 / 300, 0.4 + 0.2 / 400));
    assert.deepEqual(plain(effect.inspect()[0].boxes), boxes, 'small moves inside a quantum keep boxes still');
    env.tick(Math.ceil(1.15 / 0.016) + 4);
    state = effect.inspect();
    assert.equal(state[0].passes, 0, 'the pass ends after its duration');
    assert.deepEqual(plain(state[0].boxes), boxes, 'a resting pointer keeps the same boxes');
    env.tick(30); assert.equal(env.frames.size, 0, 'animation stops once settled');
    first.emit('pointermove', point(first, 0.34, 0.55));
    assert.notDeepEqual(plain(effect.inspect()[0].boxes), boxes, 'moving to another region updates detection');
    first.emit('pointermove', point(first, 0.98, 0.98));
    assert.equal(effect.inspect()[0].boxes.length, 0, 'no frames when the pointer is away from the mark');
    first.emit('pointerleave', { pointerType: 'mouse' });
    env.tick(40);
    state = effect.inspect();
    assert.equal(state[0].boxes.length, 0); assert.equal(state[0].active, false); assert.equal(env.frames.size, 0);
    first.emit('pointerenter', point(first, 0.5, 0.4));
    assert.equal(effect.inspect()[0].passes, 1, 'every new entry triggers a pass');
    second.emit('pointerdown', point(second, 0.5, 0.4, 'touch'));
    assert.equal(effect.inspect()[1].passes, 1, 'touch press triggers the pass');
    second.emit('pointerup', { pointerType: 'touch', pointerId: 7 });
    assert.equal(effect.inspect()[1].active, false, 'lifting releases the card');
    env.window.emit('blur');
    assert.ok(effect.inspect().every(item => !item.active && item.passes === 0 && item.boxes.length === 0), 'blur clears every card');
    assert.equal(env.frames.size, 0);
    effect.destroy();
    assert.equal(root.libraryComponent, undefined);
    assert.equal(first.querySelectorAll('.brand-signal-tags').length, 0, 'destroy removes the tag layer');
    first.emit('pointerenter', point(first, 0.5, 0.4)); assert.equal(env.frames.size, 0, 'destroyed instance has no listeners');
});

test('parameters are clamped, instances are isolated and reduced motion skips the pass', async () => {
    const env = environment(true), a = env.root(), b = env.root();
    const first = env.mount(a, { logos }), second = env.mount(b, { logos });
    await settle();
    first.update({ duration: 99, zoom: 'x', boxes: 2.6, links: 'no', intensity: -1 });
    assert.deepEqual(plain(first.getConfig()), { duration: 2.4, intensity: 0, zoom: 1.55, boxes: 3, links: true });
    first.update({ boxes: 1, links: false });
    assert.equal(first.getConfig().boxes, 1); assert.equal(second.getConfig().boxes, 3, 'instances do not share parameters');
    const card = a.querySelectorAll('.brand-signal')[0];
    card.emit('pointerenter', point(card, 0.5, 0.4));
    const state = first.inspect()[0];
    assert.equal(state.passes, 0, 'reduced motion: no noise pass');
    assert.equal(state.boxes.length, 1, 'reduced motion still shows detection immediately');
    env.tick(2); assert.equal(env.frames.size, 0);
    first.reset();
    assert.deepEqual(plain(first.getConfig()), { duration: 1.15, intensity: 1, zoom: 1.55, boxes: 3, links: true });
    assert.equal(first.inspect()[0].boxes.length, 0, 'reset clears temporary state');
    first.destroy(); second.destroy();
});
