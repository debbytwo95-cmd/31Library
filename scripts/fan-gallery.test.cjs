const { test } = require('node:test');
const assert = require('node:assert/strict');
const { buildSync } = require('../single-web/components/gallery/fan-gallery-studio/node_modules/esbuild');
const vm = require('node:vm');
const fs = require('node:fs');
const readTestPage = require('./read-test-page.cjs');
function load(entry) {
    const code = buildSync({ entryPoints: ['single-web/components/gallery/fan-gallery-studio/components/' + entry], bundle: true, platform: 'node', format: 'cjs', write: false }).outputFiles[0].text;
    const module = { exports: {} }; vm.runInNewContext(code, { module, exports: module.exports, require }); return module.exports;
}
const { fanDefaults, fanPose, fanLayout, fanLayer } = load('fan-layout.ts');
const { fanSpring, fanSettleTime } = load('fan-motion.ts');
function polygon(pose, w, h) {
    const a = pose.rotation * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    return [[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([x,y]) => [pose.x + x*c-y*s, pose.y+x*s+y*c]);
}
function spanAt(poly, y) {
    const xs = [];
    for (let i=0;i<4;i++) { const [x1,y1]=poly[i],[x2,y2]=poly[(i+1)%4]; if (y < Math.min(y1,y2)-1e-8 || y > Math.max(y1,y2)+1e-8) continue; if (Math.abs(y2-y1)<1e-8) xs.push(x1,x2); else xs.push(x1+(x2-x1)*(y-y1)/(y2-y1)); }
    return xs.length ? [Math.min(...xs),Math.max(...xs)] : null;
}
test('curved fan is symmetric with one front side and a lifted straight active card', () => {
    const o = fanDefaults;
    for(let i=0;i<5;i++) { const a=fanPose(i,5,o),b=fanPose(4-i,5,o); assert.ok(Math.abs(a.x+b.x)<1e-8); assert.ok(Math.abs(a.y-b.y)<1e-8); assert.ok(Math.abs(a.rotation+b.rotation)<1e-8); assert.equal(fanLayer(i,5,o),4-i); assert.equal(fanLayer(i,5,{...o,stackFrom:'right'}),i); }
    const rest=fanPose(0,5,o),active=fanPose(0,5,o,0); assert.equal(active.x,rest.x);assert.equal(active.y,rest.y-o.lift);assert.equal(active.rotation,0);
});
test('every active card clears all rotated neighbors by spread; each side travels as one piece', () => {
    for(const count of [3,5,8]) for(const tilt of [0,14.5,40]) for(const lift of [0,42,110]) {
        const o={...fanDefaults,tilt,lift},w=o.cardWidth,h=w/o.aspectRatio;
        for(let active=0;active<count;active++) {
            const a=polygon(fanPose(active,count,o,active),w,h),shifts={left:[],right:[]};
            for(let i=0;i<count;i++) { if(i===active)continue; const pose=fanPose(i,count,o,active),rest=fanPose(i,count,o);shifts[i<active?'left':'right'].push(pose.x-rest.x);const b=polygon(pose,w,h);const top=Math.max(Math.min(...a.map(p=>p[1])),Math.min(...b.map(p=>p[1]))),bottom=Math.min(Math.max(...a.map(p=>p[1])),Math.max(...b.map(p=>p[1])));if(top>bottom)continue;
                const ys=[top,bottom,...a.map(p=>p[1]),...b.map(p=>p[1])].filter(y=>y>=top&&y<=bottom);
                for(const y of ys){const sa=spanAt(a,y),sb=spanAt(b,y);if(!sa||!sb)continue; const gap=i<active?sa[0]-sb[1]:sb[0]-sa[1];assert.ok(gap>=o.spread*w-1e-6,`clearance count=${count} active=${active} neighbor=${i} gap=${gap}`);}
            }
            for(const side of Object.values(shifts)) assert.ok(side.every(x=>Math.abs(x-side[0])<1e-6));
        }
    }
});
test('narrow fitting preserves card proportions and resting bounds', () => {
    for(const available of [240,320,600,1000]) {const l=fanLayout(available,5,fanDefaults);assert.ok(l.spacing>=fanDefaults.spacing*0.4-1e-8);assert.ok(l.spacing<=fanDefaults.spacing);assert.ok(l.fit>0&&l.fit<=1);assert.ok(Math.abs(l.width/l.height-fanDefaults.aspectRatio)<1e-8);for(let i=0;i<5;i++)for(const [x] of polygon(fanPose(i,5,l.options),l.options.cardWidth,l.options.cardWidth/l.options.aspectRatio))assert.ok(l.originX+x*l.fit>=16-1e-6&&l.originX+x*l.fit<=available-16+1e-6);}
});
test('time-based entrance springs settle for soft and bouncy configurations', () => {
    for(const speed of [0.1,0.7,2])for(const bounce of [0,0.35,1]){assert.equal(fanSpring(0,speed,bounce),0);const t=fanSettleTime(speed,bounce);for(let s=t;s<t+2;s+=0.05)assert.ok(Math.abs(fanSpring(s,speed,bounce)-1)<=0.00101);}
});

test('real Vue controls keep the reference ranges, direct numeric inputs and full card-count choices', async () => {
    const { numericControls } = await import('../single-web/components/gallery/fan-gallery-studio/controls.js');
    const page = readTestPage('single-web/components/gallery/fan-gallery-studio/index.html');
    const recorded = JSON.parse(fs.readFileSync('single-web/components/gallery/fan-gallery-studio/verification/reference-parameters.json', 'utf8'));
    assert.equal(numericControls.length, recorded.separate.sliders.length);
    numericControls.forEach((control, index) => {
        const observed = recorded.separate.sliders[index];
        for (const key of ['min','max','step']) assert.equal(control[key], Number(observed[key]), control.key + ' ' + key);
        const range = page.match(new RegExp('<input[^>]+id="' + control.key + '"[^>]*>'))?.[0];
        const number = page.match(new RegExp('<input[^>]+id="' + control.key + '-number"[^>]*>'))?.[0];
        assert.ok(range && number, control.key + ': both controls rendered by Vue SSR');
        assert.ok(range.includes('type="range"') && number.includes('type="number"'));
        for (const key of ['min','max','step']) assert.ok(range.includes(key + '="' + control[key] + '"'));
    });
    const count = page.match(/<select id="count">([\s\S]*?)<\/select>/)[1];
    assert.equal((count.match(/<option /g) || []).length, 15);
    for (const section of ['Motion','Playback','Appearance','Content']) assert.ok(page.includes(section));
    assert.ok(page.includes('id="separateScroll"') && page.includes('id="apply-images"') && page.includes('id="fan-viewport-guides"'));
});

test('count changes retain the centered image and all six presets match the observed reference', async () => {
    const { resizeItems, defaultItems, presets, currentPreset } = await import('../single-web/components/gallery/fan-gallery-studio/controls.js');
    for (let count = 1; count <= 15; count++) {
        const items = resizeItems(defaultItems, count);
        assert.equal(items.length, count); assert.equal(items[Math.floor(count / 2)].src, defaultItems[2].src);
        assert.ok(items.every(item => item.src && item.alt)); assert.notEqual(items[0], defaultItems[0]);
    }
    const recorded = JSON.parse(fs.readFileSync('single-web/components/gallery/fan-gallery-studio/verification/reference-parameters.json', 'utf8'));
    const names = ['speed','stagger','bounce','hoverSpeed','spacing','curve','tilt','lift','spread','viewportStart','cardWidth','aspectRatio','radius'];
    assert.equal(presets.length, 6);
    for (const preset of presets) {
        const name = preset.label.split(' · ')[1], observed = recorded.presets[name]; assert.ok(observed);
        for (const key of Object.keys(preset.values).filter(key => key !== 'stackFrom')) assert.equal(preset.values[key], Number(observed.ranges[names.indexOf(key)][1]), name + ' ' + key);
        assert.equal(currentPreset({ ...preset.values, cardWidth: 300 }), preset.value);
    }
    assert.equal(currentPreset({ ...presets[0].values, tilt: 38 }), 'custom');
});
