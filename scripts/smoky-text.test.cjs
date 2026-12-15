const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

class Element extends EventTarget {
    constructor(name = 'div') {
        super();
        this.nodeName = name;this.children = [];this.className = '';this.textContent = '';
        this.dataset = {};this.attributes = {};this.parent = null;
        this.style = { values:{}, setProperty(key, value) { this.values[key] = value; } };
        this.style.removeAttribute = () => {};
    }
    setAttribute(key, value) { this.attributes[key] = value; }
    removeAttribute(key) { delete this.attributes[key]; }
    append(...nodes) { nodes.forEach(node => { node.parent = this;this.children.push(node); }); }
    replaceChildren(...nodes) { this.children = [];this.append(...nodes); }
    remove() { if (this.parent) this.parent.children = this.parent.children.filter(node => node !== this);this.parent = null; }
    querySelector(selector) { return walk(this).find(node => node.className.split(' ').includes(selector.slice(1))) || null; }
    getBoundingClientRect() { return { top:this.dataset.top === undefined ? 0 : Number(this.dataset.top) }; }
    get offsetTop() { return Number(this.dataset.top) || 0; }
    emit(name, properties = {}) {
        const event = new Event(name);
        for (const [key, value] of Object.entries(properties)) Object.defineProperty(event, key, { value });
        this.dispatchEvent(event);
    }
}
function walk(node) { return node.children.flatMap(child => [child, ...walk(child)]); }
function environment(reduced = false) {
    const window = new Element('window'), document = new Element('document'), head = new Element('head'), media = new Element('media');
    media.matches = reduced;
    Object.assign(document, { ownerDocument:document, head });
    document.createElement = tag => new Element(tag);
    const timers = new Map();let id = 0;
    vm.runInNewContext(fs.readFileSync('single-web/components/text/smoky-text-studio/effect.js', 'utf8'), {
        window, document, matchMedia:() => media, AbortController, Intl,
        setTimeout(fn, delay) { timers.set(++id, { fn, delay });return id; },
        clearTimeout(value) { timers.delete(value); },
        ResizeObserver:class { observe() {} disconnect() {} }
    });
    function create(options = {}) {
        const root = new Element(), button = new Element('button'), content = new Element('span');
        button.className = 'library-smoky-text-trigger';content.className = 'library-smoky-text-content';
        button.append(content);root.append(button);
        root.ownerDocument = document;
        const runtime = window.LibrarySmokyText.mount(root, { text:'Smoke Test', autoplay:false, ...options });
        return { root, button, content, runtime, glyphs:() => content.children.flatMap(word => word.children) };
    }
    return { window, document, head, media, create, timers, pending() { return [...timers.values()]; } };
}

test('mount builds one crisp, still glyph per character with a scoped keyframe sheet', () => {
    const env = environment(), a = env.create();
    assert.equal(a.glyphs().length, 'Smoke Test'.length);
    assert.equal(a.content.children.length, 3, 'each word keeps its own box next to the space box');
    assert.ok(a.glyphs().every(glyph => !glyph.attributes.style));
    assert.notEqual(a.root.dataset.playing, 'true');
    const sheet = env.head.children[0];
    assert.equal(sheet.attributes['data-smoky-text'], '');
    assert.match(sheet.textContent, /@keyframes smt-bl-a/);
    assert.match(sheet.textContent, /@keyframes smt-c-b/);
    assert.equal(a.root.style.values['--smoky-text-size'], '32px');
    a.runtime.destroy();
    assert.equal(env.head.children.length, 0, 'destroy removes the injected keyframes');
});

test('default mount autoplays once, settles without another timer, and updates stay still', () => {
    const env = environment(), a = env.create();
    const runtime = env.window.LibrarySmokyText.mount(a.root);
    assert.equal(env.window.LibrarySmokyText.defaults.autoplay, true);
    assert.equal(env.window.LibrarySmokyText.defaults.text, 'SMOKY TEXT');
    assert.equal(a.root.dataset.playing, 'true');
    assert.equal(env.pending().length, 1);
    env.pending()[0].fn();
    assert.equal(a.root.dataset.playing, 'false');
    assert.equal(env.pending().length, 0, 'completion schedules no repeat');
    runtime.update({ duration:3 });
    assert.equal(a.root.dataset.playing, 'false');
    runtime.update({ text:'SMOKY\nTEXT\r\nONE LINE' });
    assert.equal(a.glyphs().map(glyph => glyph.textContent).join(''), 'SMOKY TEXT ONE LINE');
    assert.ok(!a.content.children.some(node => node.nodeName === 'br'));
    runtime.destroy();
    const reduced = environment(true), b = reduced.create({ autoplay:true });
    assert.equal(b.root.dataset.playing, 'false');
    assert.equal(reduced.pending().length, 0);
    b.runtime.destroy();
});

test('play staggers letters, alternates variants and stops cleanly after the total time', () => {
    const env = environment(), a = env.create({ duration:1.6 });
    assert.equal(a.runtime.play(), true);
    const glyphs = a.glyphs();
    assert.match(glyphs[0].style.animationName, /-a-\d+$/);
    assert.match(glyphs[1].style.animationName, /-b-\d+$/);
    assert.equal(glyphs[0].style.animationDelay, '0s');
    assert.ok(Number.parseFloat(glyphs.at(-1).style.animationDelay) > 0);
    assert.equal(a.root.dataset.playing, 'true');
    const [timer] = env.pending();
    timer.fn();
    assert.ok(a.glyphs().every(glyph => !glyph.attributes.style), 'letters return to the crisp state');
    assert.equal(a.root.dataset.playing, 'false');
    a.runtime.destroy();
});

test('wrapped visual rows restart the stagger and each instance owns its colored keyframes', () => {
    const env = environment(), a = env.create({ text:'One two three', animationMode:'multiLine', duration:2, delay:0.4 });
    const boxes = a.content.children;
    boxes.forEach((box, i) => { box.dataset.top = i >= 2 ? '90' : '0'; });
    a.runtime.play();
    const first = boxes[0].children[0], wrapped = boxes[2].children[0];
    assert.equal(first.style.animationDelay, '0.4s');
    assert.equal(wrapped.style.animationDelay, '0.4s', 'automatic wrapping restarts the per-line stagger');
    assert.equal(first.style.animationDuration, '1s');
    assert.equal(a.root.dataset.total, '2.4');
    const b = env.create({ color:'#ff0000', animationMode:'inPlace' });
    b.runtime.play();
    assert.notEqual(first.style.animationName.split('-').at(-1), b.glyphs()[0].style.animationName.split('-').at(-1));
    assert.ok(env.head.children[0].textContent.includes('@keyframes ' + first.style.animationName));
    assert.ok(env.head.children[1].textContent.includes('@keyframes ' + b.glyphs()[0].style.animationName));
    assert.equal(b.glyphs()[0].style.animationDuration, '2s', 'in-place uses the full duration');
    a.runtime.destroy();b.runtime.destroy();
});

test('direction, mode, intensity and invalid input follow the documented ranges', () => {
    const env = environment(), a = env.create({ position:'topLeft', animationMode:'inPlace' });
    a.runtime.play();
    assert.match(a.glyphs()[0].style.animationName, /^smt-c-a/);
    a.runtime.update({ position:'bottomLeft', animationMode:'multiLine', text:'Hello world' });
    a.runtime.play();
    assert.match(a.glyphs()[0].style.animationName, /^smt-bl-a/);
    a.runtime.update({ intensity:999, fontSize:5, duration:99, color:'nope' });
    assert.equal(a.root.style.values['--smoky-text-size'], '16px');
    assert.match(env.head.children[0].textContent, /#18181c/, 'invalid colors keep the previous library primary value');
    assert.ok(env.head.children[0].textContent.includes('206px'), 'maximum intensity reaches the peak blur');
    a.runtime.update({ color:'#ff0000' });
    assert.match(env.head.children[0].textContent, /#ff0000/);
    assert.ok(!env.head.children[0].textContent.includes('#18181c'));
    a.runtime.update({ text:'你 e\u0301 <script>' });
    assert.ok(a.glyphs().some(glyph => glyph.textContent === 'e\u0301'));
    assert.equal(a.glyphs().map(glyph => glyph.textContent).join(''), '你 e\u0301 <script>');
    a.runtime.destroy();
});

test('cancellation, reduced motion, remount and destruction keep instances independent', () => {
    const env = environment(), a = env.create(), b = env.create();
    a.runtime.play();b.runtime.play();
    a.runtime.play();
    assert.equal(a.root.dataset.playing, 'true');
    a.root.emit('pointercancel');
    assert.equal(a.root.dataset.playing, 'false');
    assert.equal(b.root.dataset.playing, 'true');
    env.window.emit('blur');
    assert.equal(b.root.dataset.playing, 'false');
    b.runtime.play();
    env.document.hidden = true;env.document.emit('visibilitychange');
    assert.equal(b.root.dataset.playing, 'false');
    env.document.hidden = false;
    env.media.matches = true;
    assert.equal(b.runtime.play(), false, 'reduced motion stays crisp');
    env.media.matches = false;
    const before = a.glyphs()[0];
    const word = before.parent;
    const next = env.window.LibrarySmokyText.mount(a.root);
    assert.equal(a.root.libraryComponent, next, 'remount adopts the new instance');
    assert.equal(before.parent, word, 'remount leaves the old detached glyph tree alone');
    assert.notEqual(a.glyphs()[0], before, 'remount builds fresh glyphs');
    next.destroy();
    assert.equal(a.root.libraryComponent, undefined);
    assert.equal(next.play(), false);
    b.runtime.destroy();
});

test('a broken previous instance can never block a new mount', () => {
    const env = environment(), a = env.create();
    const dead = { destroy() { throw new TypeError('x.animate is not a function'); } };
    a.root.libraryComponent = dead;
    const next = env.window.LibrarySmokyText.mount(a.root);
    assert.equal(a.root.libraryComponent, next, 'mount replaces an instance whose destroy failed');
    assert.equal(next.play(), true, 'the replacement stays interactive');
    a.root.emit('pointercancel');
    assert.ok(a.glyphs().every(glyph => !glyph.attributes.style));
    next.destroy();
});

test('pointer entry plays only for trusted, non-touch input while click always replays', () => {
    const env = environment(), a = env.create();
    a.root.emit('pointerenter', { pointerType:'mouse' });
    assert.notEqual(a.root.dataset.playing, 'true', 'synthetic pointer events are ignored');
    a.root.emit('pointerenter', { pointerType:'mouse', isTrusted:true });
    assert.equal(a.root.dataset.playing, 'true');
    a.root.emit('pointercancel');
    const click = new Event('click');
    Object.defineProperty(click, 'isTrusted', { value:true });
    a.button.dispatchEvent(click);
    assert.equal(a.root.dataset.playing, 'true');
    const touch = new Event('pointerenter');
    Object.defineProperties(touch, { isTrusted:{ value:true }, pointerType:{ value:'touch' } });
    a.runtime.reset();
    a.root.dispatchEvent(touch);
    assert.equal(a.root.dataset.playing, 'false', 'touch entry does not fake a hover');
    a.runtime.destroy();
});
