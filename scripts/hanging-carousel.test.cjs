const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const readTestPage = require('./read-test-page.cjs');
const project = 'single-web/components/gallery/hanging-carousel-studio/';
const context = { window:{} };
vm.runInNewContext(fs.readFileSync(project + 'effect.js','utf8'),context);
const { defaults,aspects,model } = context.window.LibraryHangingCarousel;
const config = model.normalize({});
function run(state,seconds,options = config,observe) {
    for (let t = 0; t < seconds; t += 1 / 60) { model.step(state,options,1 / 60); observe?.(state,t); if (model.settled(state)) return t; }
    return Infinity;
}

test('normalize clamps every range and rejects unknown choices', () => {
    const low = model.normalize({ cardWidth:-1,radius:-5,stringLength:0,stringWidth:0,tilt:-9,depth:-9,swing:-9,sway:0,stiffness:0,damping:0,breeze:-1,aspect:'9:9',hoverSwitch:0,wheel:''});
    assert.deepEqual([low.cardWidth,low.radius,low.stringLength,low.stringWidth,low.tilt,low.depth,low.swing,low.sway,low.stiffness,low.damping,low.breeze],[200,0,80,1,0,0,0,5,60,6,0]);
    assert.equal(low.aspect,defaults.aspect); assert.equal('stringColor' in defaults,false,'no string colour option');
    assert.equal(low.hoverSwitch,false); assert.equal(low.wheel,false);
    assert.equal(defaults.showText,false,'text is hidden by default'); assert.equal(model.normalize({ showText:1 }).showText,true); assert.equal(model.normalize({}).showText,false);
    const high = model.normalize({ cardWidth:9e9,stringWidth:99,stiffness:9e9,breeze:500,cardWidth2:1 });
    assert.deepEqual([high.cardWidth,high.stringWidth,high.stiffness,high.breeze],[480,40,400,100]);
    assert.equal(model.normalize({ cardWidth:'abc' }).cardWidth,defaults.cardWidth);
    for (const ratio of Object.keys(aspects)) assert.equal(model.normalize({ aspect:ratio }).aspect,ratio);
});

test('cyclic chain index keeps every slot nearest the chain position', () => {
    for (const slots of [5,6,12]) for (const position of [-30.4,-7,0,.49,3.5,17.2,40]) {
        for (let slot = 0; slot < slots; slot++) {
            const index = model.chainIndex(slot,position,slots);
            assert.equal(((index % slots) + slots) % slots,slot);
            assert.ok(Math.abs(index - position) <= slots / 2 + 1e-9,`slot ${slot} of ${slots} at ${position} → ${index}`);
        }
    }
});

test('one step travels fast, swings past rest and settles after a few decaying swings', () => {
    const state = model.create(12); state.target = 1;
    let arrival = Infinity, overshoot = 0, previous = 0;
    const peaks = [];
    const settledAt = run(state,6,config,(current,t) => {
        if (arrival === Infinity && Math.abs(current.position - 1) < .02) arrival = t;
        overshoot = Math.max(overshoot,current.position - 1);
        const card = current.cards[1];
        if (previous && Math.sign(card.spin) !== Math.sign(previous)) peaks.push(card.angle);
        previous = card.spin;
    });
    assert.ok(arrival > .15 && arrival < .45,'arrival ' + arrival);
    assert.ok(overshoot > 0 && overshoot < .08,'travel overshoots only slightly: ' + overshoot);
    assert.ok(peaks.length >= 3,'swings a few times');
    assert.ok(Math.abs(peaks[0]) > config.swing * .8 && Math.abs(peaks[0]) < config.swing * 1.6,'first swing follows the chain velocity');
    for (let i = 1; i < 4; i++) {
        assert.ok(Math.sign(peaks[i]) === -Math.sign(peaks[i - 1]),'pendulum alternates');
        assert.ok(Math.abs(peaks[i]) < Math.abs(peaks[i - 1]) * .6,'each swing decays');
    }
    assert.ok(settledAt < 3,'settles ' + settledAt);
    model.rest(state);
    assert.equal(state.position,1); assert.equal(state.velocity,0); assert.ok(model.settled(state));
});

test('retargeting mid-flight turns smoothly from the current state instead of queueing', () => {
    const state = model.create(12); state.target = 8;
    run(state,.12);
    const position = state.position, velocity = state.velocity;
    assert.ok(position > 0 && velocity > 0);
    state.target = 3;
    model.step(state,config,1 / 60);
    assert.ok(Math.abs(state.position - position) < velocity / 60 + .02,'no jump on retarget');
    let reversed = false, maxPosition = state.position;
    const settledAt = run(state,6,config,current => { if (current.velocity < 0) reversed = true; maxPosition = Math.max(maxPosition,current.position); });
    assert.ok(reversed); assert.ok(maxPosition < 8,'never continues to the abandoned target');
    assert.ok(settledAt < 4); model.rest(state); assert.equal(state.position,3);
});

test('rapid input stays bounded: speed is capped and a burst of targets lands on the last one', () => {
    const state = model.create(12);
    let peak = 0;
    for (let n = 1; n <= 40; n++) { state.target = n % 2 ? n : n - 3; run(state,1 / 30,config,current => { peak = Math.max(peak,Math.abs(current.velocity)); }); }
    state.target = 25;
    assert.ok(peak <= 14 + 1e-9,'velocity cap');
    for (const card of state.cards) assert.ok(Number.isFinite(card.angle) && Math.abs(card.angle) < 60);
    assert.ok(run(state,10) < 10); model.rest(state); assert.equal(state.position,25);
});

test('zero swing keeps cards level; higher sway damps the pendulum sooner', () => {
    const flat = model.create(6); flat.target = 2;
    run(flat,4,model.normalize({ swing:0 }),current => current.cards.forEach(card => assert.ok(Math.abs(card.angle) < 1e-9)));
    const times = [10,25,50].map(sway => { const state = model.create(6); state.target = 1; return run(state,8,model.normalize({ sway })); });
    assert.ok(times[0] > times[1] && times[1] > times[2],times.join(' > '));
});

test('real Vue controls match the runtime ranges and defaults', () => {
    const page = readTestPage(project + 'index.html');
    const ranges = { cardWidth:[200,480],radius:[0,40],stringLength:[80,280],stringWidth:[1,40],tilt:[0,30],depth:[0,60],swing:[0,30],sway:[5,60],stiffness:[60,400],damping:[6,40],breeze:[0,100] };
    const inputs = [...page.matchAll(/<input[^>]+type="range"[^>]*>/g)].map(match => match[0]);
    assert.equal(inputs.length,Object.keys(ranges).length);
    assert.ok(inputs[0].includes('id="cardWidth"'),'first range is the card width');
    for (const [key,[min,max]] of Object.entries(ranges)) {
        const input = inputs.find(tag => tag.includes('id="' + key + '"'));
        assert.ok(input,key);
        for (const [name,value] of [['min',min],['max',max],['value',defaults[key]]]) assert.ok(input.includes(name + '="' + value + '"'),key + ' ' + name);
        assert.equal(model.normalize({ [key]:min - 1 })[key],min); assert.equal(model.normalize({ [key]:max + 1 })[key],max);
    }
    assert.ok(page.includes('<select id="aspect"')); assert.ok(!page.includes('id="stringColor"'),'string colour control removed');
    assert.ok(/<input id="hoverSwitch" type="checkbox"[^>]*checked/.test(page));
    const showText = page.match(/<input id="showText" type="checkbox"[^>]*>/)?.[0];
    assert.ok(showText && !showText.includes('checked'),'the text toggle starts off');
    for (const value of Object.keys(aspects)) assert.ok(page.includes('<option value="' + value + '"'),value);
    assert.ok(page.includes('id="hanging-carousel" class="library-hanging"'));
});
