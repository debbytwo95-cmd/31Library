const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

class Element extends EventTarget {
    constructor() {
        super();this.dataset = {};this.attributes = {};
        this.style = { setProperty(key, value) { this[key] = value; } };
    }
    setAttribute(key, value) { this.attributes[key] = value; }
    emit(name, properties = {}) { const event = new Event(name);Object.assign(event, properties);this.dispatchEvent(event); }
}
function environment(reduced = false) {
    const window = new Element(), document = new Element(), media = new Element();media.matches = reduced;
    const frames = new Map();let time = 0, sequence = 0;
    vm.runInNewContext(fs.readFileSync('single-web/components/text/fade-left-to-right-studio/effect.js','utf8'), {
        window, document, matchMedia:() => media, AbortController, performance:{ now:() => time },
        requestAnimationFrame(callback) { frames.set(++sequence,callback);return sequence; },
        cancelAnimationFrame(id) { frames.delete(id); }
    });
    function create(options) {
        const root = new Element(), button = new Element(), text = new Element();
        root.querySelector = () => button;button.querySelector = () => text;
        return { root, button, text, runtime:window.LibraryFadeLeftToRight.mount(root,options) };
    }
    function advance(milliseconds) {
        time += milliseconds;const pending = [...frames.values()];frames.clear();pending.forEach(callback => callback(time));
    }
    return { window, document, media, frames, create, advance };
}
const edge = text => Number(text.style.maskImage.match(/black ([\d.-]+)%/)[1]);

test('fade stays idle, ignores synthetic input, crosses the full soft edge and stops', () => {
    const env = environment(), a = env.create();
    assert.equal(env.frames.size,0);assert.equal(a.root.dataset.revealing,'false');
    a.button.emit('click');a.root.emit('pointerenter',{ pointerType:'mouse' });assert.equal(env.frames.size,0);
    a.runtime.play();assert.equal(edge(a.text),-30);
    env.advance(450);assert.ok(Math.abs(edge(a.text) - 35) < .01,'ease-in-out midpoint traverses half of the 130% range');
    env.advance(450);assert.equal(env.frames.size,0);assert.equal(a.text.style.maskImage,'');
    assert.equal(a.root.dataset.revealing,'false');env.advance(10000);assert.equal(env.frames.size,0);
    a.runtime.destroy();
});

test('replay, cancellation, hidden state, remount and destruction keep instances independent', () => {
    const env = environment(), a = env.create(), b = env.create();
    a.runtime.play();b.runtime.play();env.advance(200);a.runtime.play();
    assert.equal(env.frames.size,2);assert.equal(edge(a.text),-30);assert.ok(edge(b.text) > -30);
    a.root.emit('pointerleave');assert.equal(a.root.dataset.revealing,'false');assert.equal(env.frames.size,1);
    b.root.emit('pointercancel');assert.equal(env.frames.size,0);
    a.runtime.play();env.window.emit('blur');assert.equal(env.frames.size,0);
    b.runtime.play();env.document.hidden = true;env.document.emit('visibilitychange');assert.equal(env.frames.size,0);
    b.runtime.play();assert.equal(env.frames.size,0);env.document.hidden = false;
    a.runtime.play();const old = a.runtime;
    const next = env.window.LibraryFadeLeftToRight.mount(a.root);assert.equal(env.frames.size,0);
    old.play();assert.equal(env.frames.size,0);next.play();assert.equal(env.frames.size,1);
    next.destroy();next.play();assert.equal(env.frames.size,0);assert.equal(a.root.libraryComponent,undefined);
    b.runtime.destroy();
});

test('parameter changes remain still, preserve literal text, clamp ranges and respect reduced motion', () => {
    const env = environment(), a = env.create();
    a.runtime.play();a.runtime.update({ text:'你 e\u0301 <script>alert(1)</script>', duration:.1, softness:100, fontSize:1000 });
    assert.equal(a.text.textContent,'你 e\u0301 <script>alert(1)</script>');assert.equal(env.frames.size,0);
    assert.equal(a.root.style['--fade-left-to-right-size'],'72px');a.runtime.play();assert.equal(edge(a.text),-100);
    env.advance(100);assert.equal(env.frames.size,0);
    a.runtime.play();env.media.matches = true;env.media.emit('change');assert.equal(env.frames.size,0);
    a.runtime.play();assert.equal(env.frames.size,0);env.media.matches = false;
    a.runtime.update({ softness:0, duration:NaN, text:' ' });a.runtime.play();assert.equal(edge(a.text),0);
    assert.equal(a.text.textContent,'你 e\u0301 <script>alert(1)</script>');
    a.runtime.destroy();
    const reduced = environment(true), b = reduced.create();b.runtime.play();assert.equal(reduced.frames.size,0);b.runtime.destroy();
});
