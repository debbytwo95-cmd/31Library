/* Build and run npm run preview first. Real browser input, normal motion by default. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const readCodeDocument = require('./read-code-document.cjs');
const { writeExample } = require('./code-document-example.cjs');
const base = process.argv[2] || 'http://127.0.0.1:8181/31Library/';
const detail = new URL('single-web/components/gallery/hanging-carousel-studio/index.html',base).href;
const output = path.resolve(__dirname,'../output/hanging-carousel');
const report = { checks:[],motion:{},errors:[],nativeTransitionAborts:[],badResponses:[] };
const pass = name => { report.checks.push(name); console.log('PASS:',name); };
let browser;
// In-page sampler: records the chain and the active card every animation frame until the loop stops.
const sampleMotion = () => new Promise(resolve => {
    const root = document.querySelector('.library-hanging'), api = root.libraryComponent, samples = [];
    let start = 0;
    const shown = () => root.querySelector('.hanging-name .hanging-text:not(.is-leaving)')?.textContent;
    const frame = time => {
        const state = api.inspect();
        // Wait (up to 1s) for the real input to start the motion, then sample until the loop stops.
        if (!start) { if (!state.moving && (samples.waited = (samples.waited || 0) + 1) < 60) return requestAnimationFrame(frame); start = time; }
        const card = state.cards.find(item => item.project === state.active && Math.abs(item.depth) < 1.5);
        samples.push({ t:time - start,position:state.position,velocity:state.velocity,angle:card?.angle ?? 0,label:shown(),moving:state.moving });
        if (state.moving && time - start < 6000) requestAnimationFrame(frame); else resolve({ samples,end:state });
    };
    requestAnimationFrame(frame);
});
// In-page: a point that really lands on the lower neighbour card (tilted cards leave their bounding box corners empty).
const lowerCardPoint = node => {
    const box = node.getBoundingClientRect(), scene = node.querySelector('.hanging-scene').getBoundingClientRect();
    const card = [...node.querySelectorAll('.hanging-card')].filter(item => item.style.visibility !== 'hidden' && !item.classList.contains('is-active')).sort((a,b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top).find(item => item.getBoundingClientRect().top > box.top + box.height * .5);
    const rect = card.getBoundingClientRect(), x = rect.x + rect.width / 2;
    for (let y = Math.min(scene.bottom,box.bottom) - 6; y > rect.top; y -= 3) if (document.elementFromPoint(x,y)?.closest('.hanging-card') === card) return { x,y };
    throw new Error('lower card not reachable');
};
async function main() {
    await fs.mkdir(output,{ recursive:true });
    browser = await chromium.launch({ headless:true,...(process.platform === 'win32' ? { channel:'msedge' } : {}) });
    const context = await browser.newContext({ viewport:{ width:1440,height:1000 },reducedMotion:'no-preference',permissions:['clipboard-read','clipboard-write'],acceptDownloads:true });
    const observe = page => {
        // Site navigation view transitions may be aborted by fast test navigation; other suites record these separately too.
        page.on('pageerror',error => (error.message.includes('ViewTransition opt-in disabled') ? report.nativeTransitionAborts : report.errors).push(error.message));
        page.on('response',response => { if (response.status() >= 400) report.badResponses.push(response.url()); });
    };
    const page = await context.newPage(); observe(page);
    const ready = () => page.locator('body[data-library-ready=true]').waitFor();
    const root = page.locator('#hanging-carousel');
    const state = () => root.evaluate(node => node.libraryComponent.inspect());
    const config = () => root.evaluate(node => node.libraryComponent.getConfig());
    const still = () => page.waitForFunction(() => !document.querySelector('#hanging-carousel').libraryComponent.inspect().moving,null,{ timeout:8000 });
    const label = name => root.locator('.hanging-' + name + ' .hanging-text:not(.is-leaving)').textContent();
    const range = async (id,value) => { await page.locator('#' + id).fill(String(value)); await page.locator('#' + id).dispatchEvent('input'); };
    const option = index => root.locator('.hanging-option').nth(index);
    const hoverOption = async index => { const box = await option(index).boundingBox(); await page.mouse.move(box.x + 8,box.y + box.height / 2); };

    for (const entry of ['index.html','single-web/components/index.html']) {
        await page.goto(new URL(entry,base).href); await ready();
        await page.locator('[data-category=gallery]').click(); await page.locator('#search').fill('Hanging');
        await page.locator('[data-filter=scroll]').click(); assert.equal(await page.locator('.card').count(),1);
        const card = page.locator('[data-project=hanging-carousel-studio]');
        const cover = page.frameLocator('[data-project=hanging-carousel-studio] iframe');
        await cover.locator('body[data-library-ready=true]').waitFor();
        const coverState = () => cover.locator('#hanging-carousel').evaluate(node => node.libraryComponent.inspect());
        assert.equal(await cover.locator('.hanging-list,.hanging-meta').evaluateAll(nodes => nodes.every(node => getComputedStyle(node).display === 'none')),true);
        await page.locator('#search').hover(); await page.waitForTimeout(150);
        assert.equal((await coverState()).moving,false); assert.equal((await coverState()).target,0);
        await card.locator('iframe').hover(); await page.waitForTimeout(160);
        const hovered = await coverState(); assert.equal(hovered.target,1); assert.equal(hovered.moving,true);
        assert.equal(await card.evaluate(node => getComputedStyle(node).boxShadow),'none');
        await page.locator('#search').hover();
        await cover.locator('#hanging-carousel').evaluate(node => new Promise(resolve => { const wait = () => node.libraryComponent.inspect().moving ? requestAnimationFrame(wait) : resolve(); wait(); }));
        const back = await coverState(); assert.equal(back.target,0); assert.equal(back.position,0);
        assert.ok(back.cards.every(item => item.angle === 0 && item.shift === 0));
        if (entry === 'index.html') await cover.locator('#hanging-carousel').click({ position:{ x:170,y:170 } });
        else await card.locator('.card-info').click();
        await page.waitForURL(detail); await ready();
        await page.locator('.breadcrumbs a').first().click(); await ready();
        assert.equal(await page.locator('#search').inputValue(),'Hanging');
        await page.reload(); await ready(); assert.equal(await page.locator('.card').count(),1);
        pass(entry + ': gallery category/search/scroll filter, cover hover swings to next and back to rest, cover/title link, return and refresh');
    }

    await page.goto(detail); await ready(); await page.waitForTimeout(700);
    assert.equal(await page.locator('.stage').getByText(/LIVE PLAYGROUND/i).count(),0);
    // Default: text hidden, only the chain, centred; wheel and keys still switch, the live region announces.
    const textShown = () => root.evaluate(node => [...node.querySelectorAll('.hanging-meta,.hanging-list')].map(item => getComputedStyle(item).display !== 'none'));
    assert.equal(await page.locator('#showText').isChecked(),false); assert.deepEqual(await textShown(),[false,false],'text hidden by default');
    const hiddenLayout = await root.evaluate(node => { const box = node.getBoundingClientRect(), card = node.querySelector('.hanging-card.is-active').getBoundingClientRect(); return { dx:card.x + card.width / 2 - box.x - box.width / 2,dy:card.y + card.height / 2 - box.y - box.height / 2 }; });
    assert.ok(Math.abs(hiddenLayout.dx) < 2 && Math.abs(hiddenLayout.dy) < 2,'chain centred without text');
    await page.screenshot({ path:path.join(output,'desktop-text-hidden.png') });
    const hiddenBox = await root.boundingBox();
    await page.mouse.move(hiddenBox.x + hiddenBox.width * .12,hiddenBox.y + hiddenBox.height * .5); await page.mouse.wheel(0,120); await still();
    assert.equal((await state()).active,1); assert.ok((await root.locator('.hanging-sr').textContent()).includes('Petal Study'),'project change announced without visible text');
    await root.focus(); await page.keyboard.press('Home'); await still(); assert.equal((await state()).active,0);
    await page.mouse.move(5,5); await page.waitForFunction(() => !document.querySelector('#hanging-carousel').libraryComponent.inspect().animating,null,{ timeout:6000 });
    pass('default: text hidden, chain centred, wheel and Home switch projects with screen-reader announcements');
    await page.locator('label[for=showText]').click(); assert.deepEqual(await textShown(),[true,true],'the toggle shows labels and list');
    assert.deepEqual([await label('index'),await label('name'),await label('category'),await label('year')],['01','Afterglow','Photography','2026']);
    assert.equal(await option(0).getAttribute('aria-current'),'true');
    const rest = await state(); assert.equal(rest.moving,false); assert.equal(rest.cards.length,5);
    assert.deepEqual(rest.cards.map(item => item.depth),[-2,-1,0,1,2]);
    const strands = () => root.evaluate(node => [...node.querySelectorAll('.hanging-string')].filter(item => getComputedStyle(item).visibility === 'visible').map(item => {
        const matrix = new DOMMatrix(getComputedStyle(item).transform);
        return { fill:getComputedStyle(item).backgroundImage,opacity:Number(getComputedStyle(item).opacity),width:Math.hypot(matrix.a,matrix.b) };
    }));
    const neck = () => root.locator('.hanging-card.is-active .hanging-neck-bottom').evaluate(node => { const matrix = new DOMMatrix(getComputedStyle(node).transform); return Math.hypot(matrix.a,matrix.b); });
    const idle = () => page.waitForFunction(() => !document.querySelector('#hanging-carousel').libraryComponent.inspect().animating,null,{ timeout:6000 });
    const sampleWidths = ms => page.evaluate(ms => new Promise(resolve => {
        const out = [], start = performance.now();
        const frame = () => {
            out.push([...document.querySelectorAll('#hanging-carousel .hanging-string')].filter(item => getComputedStyle(item).visibility === 'visible').map(item => { const matrix = new DOMMatrix(getComputedStyle(item).transform); return Math.hypot(matrix.a,matrix.b); }));
            if (performance.now() - start < ms) requestAnimationFrame(frame); else resolve(out);
        };
        requestAnimationFrame(frame);
    }),ms);
    const geometry = await root.evaluate(node => {
        const box = node.getBoundingClientRect(), active = node.querySelector('.hanging-card.is-active').getBoundingClientRect();
        return { box:{ x:box.x,y:box.y,width:box.width,height:box.height },active:{ x:active.x - box.x + active.width / 2,y:active.y - box.y + active.height / 2,width:active.width,height:active.height,bottom:active.bottom,top:active.top,centre:active.x + active.width / 2,middle:active.y + active.height / 2 } };
    });
    assert.ok(Math.abs(geometry.active.x - geometry.box.width / 2) < 2 && Math.abs(geometry.active.y - geometry.box.height / 2) < 2,'active card centred');
    assert.equal((await strands()).length,0,'no strand until the pointer comes near a gap');
    const restNeck = await neck();
    assert.equal(restNeck,0,'unlinked card edges stay clean: no neck stub');
    pass('detail: centred active card, peeking tilted neighbours, unlinked at rest, labels and list');

    // Strands follow the pointer's distance to the gap between two cards: hairline first, thicker when nearer, snapping when far.
    await page.mouse.move(geometry.box.x + 20,geometry.box.y + geometry.box.height * .5); await page.waitForTimeout(150);
    assert.ok((await state()).links.every(link => link.target === 0),'a far pointer reaches no gap');
    const growing = sampleWidths(1500);
    await page.mouse.move(geometry.active.centre,geometry.active.bottom + geometry.active.height * .36,{ steps:8 });
    const grow = (await growing).filter(widths => widths.length).map(widths => Math.max(...widths));
    assert.ok(grow.length > 10 && grow[0] < grow.at(-1) * .35,'appears as a hairline and thickens: ' + grow[0].toFixed(3) + ' → ' + grow.at(-1).toFixed(3));
    await idle();
    const onGap = await strands(), gapNeck = await neck();
    assert.equal(onGap.length,1,'only the gap within reach links'); assert.ok(onGap[0].fill.includes('linear-gradient') && onGap[0].opacity === 1);
    assert.ok(gapNeck > restNeck * 2.5,'the necks flare with the strand: ' + restNeck.toFixed(2) + ' → ' + gapNeck.toFixed(2));
    const join = await root.evaluate(node => {
        const neckMatrix = new DOMMatrix(getComputedStyle(node.querySelector('.hanging-card.is-active .hanging-neck-bottom')).transform);
        const strand = [...node.querySelectorAll('.hanging-string')].find(item => getComputedStyle(item).visibility === 'visible'), strandMatrix = new DOMMatrix(getComputedStyle(strand).transform);
        return { neckWidth:neckMatrix.a,lean:Math.atan(neckMatrix.c / neckMatrix.d) * 180 / Math.PI,strandWidth:Math.hypot(strandMatrix.a,strandMatrix.b),strandAngle:Math.atan2(strandMatrix.b,strandMatrix.a) * 180 / Math.PI };
    });
    assert.ok(Math.abs(join.neckWidth - join.strandWidth) < .005,'the neck stem is exactly as wide as the strand end: ' + JSON.stringify(join));
    assert.ok(Math.abs(join.lean + join.strandAngle) < .5,'the neck leans along the strand: ' + JSON.stringify(join));
    await page.screenshot({ path:path.join(output,'desktop.png') });
    await page.mouse.move(geometry.active.centre,geometry.active.middle,{ steps:8 }); await idle();
    const atCentre = await strands(), centreNeck = await neck(), ratio = Math.min(...atCentre.map(item => item.width)) / onGap[0].width;
    assert.equal(atCentre.length,2,'from the card centre both gaps are within reach');
    assert.ok(ratio > .3 && ratio < .75,'farther pointer, thinner strand: ' + ratio.toFixed(2));
    assert.ok(centreNeck < gapNeck && centreNeck > restNeck,'necks follow the strand width');
    const thinning = sampleWidths(1600);
    await page.mouse.move(geometry.box.x + 20,geometry.active.middle,{ steps:6 });
    const thin = (await thinning).map(widths => widths.length ? Math.max(...widths) : 0);
    assert.ok(thin.some(width => width > 0 && width < atCentre[0].width * .5) && thin.at(-1) === 0,'thins to a hairline, then snaps');
    await idle(); assert.equal((await strands()).length,0); assert.ok(Math.abs(await neck() - restNeck) < .01);
    report.motion.strands = { restNeck,gapNeck,centreNeck,ratio,grow:[grow[0],grow.at(-1)] };
    pass(`strand width follows pointer distance: hairline ${grow[0].toFixed(2)} → ${grow.at(-1).toFixed(2)} on the gap, ${ratio.toFixed(2)}× from the card centre, necks ${restNeck.toFixed(2)}→${gapNeck.toFixed(2)} (stem = strand width, leaning with it); far pointer thins and snaps; idle when resting`);

    // Single step by real list hover; sample every frame.
    const cdp = await context.newCDPSession(page); await cdp.send('Performance.enable');
    const metrics = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(item => [item.name,item.value]));
    await page.evaluate(() => {
        window.styleWrites = new Set();
        const scene = document.querySelector('#hanging-carousel .hanging-scene'), before = new Map();
        for (const node of scene.querySelectorAll('*')) before.set(node,node.getAttribute('style') || '');
        window.styleObserver = new MutationObserver(records => records.forEach(record => {
            const parse = text => Object.fromEntries((text || '').split(';').map(part => part.split(':').map(value => value.trim())).filter(([key]) => key && !key.startsWith('--')));
            const old = parse(record.oldValue), now = parse(record.target.getAttribute('style'));
            for (const key of new Set([...Object.keys(old),...Object.keys(now)])) if (old[key] !== now[key]) styleWrites.add(key);
        }));
        styleObserver.observe(scene,{ subtree:true,attributes:true,attributeFilter:['style'],attributeOldValue:true });
    });
    const layoutBefore = await metrics();
    const sampling = page.evaluate(sampleMotion);
    await hoverOption(1);
    const step = await sampling; const layoutAfter = await metrics();
    const writes = await page.evaluate(() => { styleObserver.disconnect(); return [...styleWrites]; });
    const frames = step.samples, intervals = frames.slice(1).map((sample,i) => sample.t - frames[i].t).sort((a,b) => a - b);
    const arrival = frames.find(sample => Math.abs(sample.position - 1) < .02)?.t;
    const peaks = [];
    frames.forEach((sample,i) => { const prev = frames[i - 1],next = frames[i + 1]; if (prev && next && Math.abs(sample.angle) > .3 && Math.abs(sample.angle) >= Math.abs(prev.angle) && Math.abs(sample.angle) >= Math.abs(next.angle)) peaks.push(sample.angle); });
    const swapAt = frames.find(sample => sample.label === 'Petal Study')?.t;
    report.motion.step = { arrival,settled:frames.at(-1).t,peaks:peaks.slice(0,6),swapAt,frames:frames.length,medianFrame:intervals[intervals.length >> 1],p95Frame:intervals[Math.floor(intervals.length * .95)],styleWrites:writes,layouts:layoutAfter.LayoutCount - layoutBefore.LayoutCount };
    assert.ok(arrival > 120 && arrival < 500,'arrives in ~0.3s: ' + arrival);
    assert.ok(peaks.length >= 3 && Math.abs(peaks[0]) > 6,'velocity-driven swing then a few swings: ' + peaks.join(','));
    for (let i = 1; i < 3; i++) assert.ok(Math.sign(peaks[i]) === -Math.sign(peaks[i - 1]) && Math.abs(peaks[i]) < Math.abs(peaks[i - 1]),'pendulum decays');
    assert.ok(swapAt >= arrival - 40,'labels change once the chain arrives');
    assert.ok(frames.at(-1).t < 3500 && !step.end.moving,'settles and stops the loop');
    assert.ok(writes.every(key => ['transform','opacity','visibility','z-index'].includes(key)),'scene writes only transform/opacity (plus layer/visibility toggles): ' + writes);
    assert.ok(report.motion.step.layouts <= 6,'no per-frame layout: ' + report.motion.step.layouts);
    assert.ok(report.motion.step.medianFrame < 20,'60fps frame pacing: ' + report.motion.step.medianFrame);
    assert.deepEqual([await label('index'),await label('name'),await label('category'),await label('year')],['02','Petal Study','Motion','2025']);
    assert.equal(await option(1).getAttribute('aria-current'),'true');
    assert.ok((await state()).cards.every(item => item.angle === 0 && item.shift === 0));
    pass(`real list hover: travel ${Math.round(arrival)}ms, swings ${peaks.slice(0,3).map(value => value.toFixed(1)).join('/')}°, labels after arrival, settle ${Math.round(frames.at(-1).t)}ms; only transform/opacity written, ${report.motion.step.layouts} layouts, median frame ${report.motion.step.medianFrame.toFixed(1)}ms`);

    // Interrupt: fast sweep and reversal; no queue, labels change once.
    await page.evaluate(() => {
        window.labelChanges = 0;
        new MutationObserver(records => records.forEach(record => { window.labelChanges += record.addedNodes.length; })).observe(document.querySelector('#hanging-carousel .hanging-name'),{ childList:true });
    });
    for (const index of [2,3,4,5,6,7,8,9]) { await hoverOption(index); await page.waitForTimeout(25); }
    await page.waitForTimeout(120);
    const middle = await state(); assert.equal(middle.target,9); assert.ok(middle.moving && middle.position < 9);
    await hoverOption(4); const reversed = await state(); assert.equal(reversed.target,4);
    assert.ok(Math.abs(reversed.position - middle.position) < 1.2,'no jump on reversal');
    await still();
    assert.equal(await page.evaluate(() => window.labelChanges),1); assert.equal(await label('name'),'Quiet Light');
    for (let lap = 0; lap < 3; lap++) for (let index = 0; index < 12; index++) { await hoverOption(lap % 2 ? 11 - index : index); }
    await still(); const lap = await state(); assert.equal(lap.active,11); assert.equal(lap.shown,11); assert.equal(await label('name'),'Open Circle');
    await hoverOption(0); await still();
    report.motion.rapid = { labelChanges:await page.evaluate(() => window.labelChanges) };
    pass('rapid hover sweeps retarget mid-flight without jumps or queueing; labels update once per arrival');

    // Wheel, keyboard, neighbour card click.
    const stage = await root.boundingBox(), scrollBefore = await page.evaluate(() => scrollY);
    await page.mouse.move(stage.x + stage.width * .3,stage.y + stage.height * .5);
    await page.mouse.wheel(0,120); assert.equal((await state()).target,1);
    for (let i = 0; i < 6; i++) await page.mouse.wheel(0,30);
    assert.ok((await state()).target <= 2,'wheel bursts are rate limited');
    assert.equal(await page.evaluate(() => scrollY),scrollBefore,'wheel over the carousel does not scroll the page');
    await still(); await page.waitForTimeout(260); await page.mouse.wheel(0,-120); await still();
    const afterWheel = (await state()).target;
    await root.focus(); await page.keyboard.press('ArrowDown'); assert.equal((await state()).target,afterWheel + 1); await still();
    await page.keyboard.press('End'); await still(); assert.equal((await state()).active,11); assert.equal(await label('index'),'12');
    await page.keyboard.press('Home'); await still(); assert.equal((await state()).active,0);
    await option(0).focus(); await page.keyboard.press('ArrowDown'); assert.equal(await page.evaluate(() => document.activeElement.dataset.project),'1'); await still();
    const lower = await root.evaluate(lowerCardPoint);
    const beforeClick = (await state()).target; await page.mouse.click(lower.x,lower.y);
    assert.equal((await state()).target,beforeClick + 1); await still();
    pass('wheel steps (rate-limited, page not scrolled), arrow/Home/End keys with list focus following, neighbour card click');

    // Breeze: a fast sweep across the active card pushes it, then it settles.
    const active = await root.locator('.hanging-card.is-active').boundingBox();
    await page.mouse.move(active.x - 60,active.y + active.height / 2); await page.waitForTimeout(150);
    const breezing = page.evaluate(sampleMotion);
    await page.mouse.move(active.x + active.width + 60,active.y + active.height / 2,{ steps:8 });
    const breeze = await breezing; const maxAngle = Math.max(...breeze.samples.map(sample => Math.abs(sample.angle)));
    report.motion.breeze = { maxAngle,settled:breeze.samples.at(-1).t };
    assert.ok(maxAngle > 1.5,'breeze swings the card: ' + maxAngle); assert.equal(breeze.end.target,beforeClick + 1);
    assert.ok(breeze.end.cards.every(item => item.angle === 0 && item.shift === 0));
    await page.locator('#preview-panel').screenshot({ path:path.join(output,'breeze-rest.png') });
    pass(`pointer breeze swings nearby cards (${maxAngle.toFixed(1)}°) without changing the project, then rests`);

    // Parameters, prompt, code document, offline HTML, reset.
    await page.locator('[data-stage-theme=dark]').click();
    await range('cardWidth',396); await range('stringWidth',6); await range('swing',18); await range('breeze',80);
    await page.locator('#aspect').selectOption('4:3');
    const snapshot = await config(); assert.equal(snapshot.cardWidth,396); assert.equal(snapshot.stringWidth,6); assert.equal(snapshot.aspect,'4:3');
    assert.ok(Math.abs(await root.locator('.hanging-card.is-active').evaluate(node => node.offsetWidth / node.offsetHeight) - 4 / 3) < .02);
    await page.locator('#copy-prompt').click(); await page.waitForFunction(() => document.querySelector('#copy-prompt').dataset.copyState === 'copied');
    const prompt = await page.evaluate(() => navigator.clipboard.readText());
    assert.ok(prompt.includes('"cardWidth":396') && !prompt.includes('stringColor') && prompt.includes('"showText":true') && prompt.includes('主题 dark') && prompt.includes('不排队'));
    await page.locator('#code-tab').click(); await page.waitForFunction(() => document.querySelector('#source-code').textContent.includes('"cardWidth":396'));
    const document = await readCodeDocument(page); await fs.writeFile(path.join(output,document.filename),document.markdown);
    assert.ok(document.code.includes('data:image/jpeg;base64,') && document.code.includes('data:font/ttf;base64,') && document.code.includes('SIL OPEN FONT LICENSE'));
    assert.ok(document.code.includes('"swing":18') && document.code.includes('"showText":true') && document.code.includes('data-appearance="dark"') && !document.code.includes('assets/images/'));
    const example = path.join(output,'hanging-carousel.html'); await writeExample(example,document.code);
    await page.locator('#reset').click(); assert.equal(await page.locator('#code-panel').isVisible(),true);
    assert.equal(await page.locator('#preview-panel').getAttribute('data-theme'),'dark');
    assert.deepEqual(await config(),await page.evaluate(() => ({ ...LibraryHangingCarousel.defaults })));
    assert.equal((await state()).target,0); assert.equal(await page.locator('#cardWidth').inputValue(),'354');
    assert.equal(await page.locator('#showText').isChecked(),false); assert.deepEqual(await textShown(),[false,false],'reset hides the text again');
    pass('edited parameters/theme in the copied prompt, code document and embedded offline HTML; reset keeps theme/tab and returns to the first project');

    const offline = await context.newPage(); observe(offline); await offline.goto(pathToFileURL(example).href);
    await offline.waitForFunction(() => document.querySelector('.library-hanging')?.libraryComponent);
    assert.equal(await offline.locator('.library-header,.settings,h1').count(),0);
    assert.equal(await offline.locator('.library-hanging').getAttribute('data-appearance'),'dark');
    assert.equal(await offline.locator('.hanging-name .hanging-text').first().evaluate(node => getComputedStyle(node).fontFamily.startsWith('LibraryHangingInter')),true);
    const offlineOption = await offline.locator('.hanging-option').nth(3).boundingBox();
    await offline.mouse.move(offlineOption.x + 8,offlineOption.y + offlineOption.height / 2);
    assert.equal(await offline.locator('.library-hanging').evaluate(node => node.libraryComponent.inspect().moving),true);
    await offline.waitForFunction(() => !document.querySelector('.library-hanging').libraryComponent.inspect().moving,null,{ timeout:8000 });
    assert.equal(await offline.locator('.hanging-name .hanging-text:not(.is-leaving)').first().textContent(),'Golden Hour');
    await offline.evaluate(() => {
        const first = document.querySelector('.library-hanging');
        const items = [...first.querySelectorAll('.hanging-card img')].slice(0,12).map((image,i) => ({ src:image.src,title:'Local ' + i }));
        first.style.height = '420px';
        const second = first.cloneNode(false); second.id = 'second'; first.after(second);
        window.firstAPI = first.libraryComponent;
        LibraryHangingCarousel.mount(second,{ ...first.libraryComponent.getConfig() },items);
    });
    await offline.locator('.library-hanging').first().focus(); await offline.keyboard.press('ArrowDown');
    await offline.waitForFunction(() => !firstAPI.inspect().moving,null,{ timeout:8000 });
    assert.equal(await offline.locator('#second').evaluate(node => node.libraryComponent.inspect().target),0);
    await offline.evaluate(() => {
        const second = document.querySelector('#second'), old = second.libraryComponent;
        LibraryHangingCarousel.mount(second,{},[{ src:'',title:'Empty' }]);
        if (!old.inspect().disposed) throw new Error('old instance survived remount');
        second.libraryComponent.destroy(); firstAPI.destroy();
    });
    assert.equal(await offline.locator('.hanging-card,.hanging-option').count(),0);
    assert.equal(await offline.locator('.library-hanging[tabindex],.library-hanging[role]').count(),0);
    await offline.close(); pass('offline export works with real hover; independent instances, remount and destroy cleanup');

    // Reduced motion: no travel or swing; scene and labels fade.
    await page.bringToFront(); await page.locator('#preview-tab').click(); await page.locator('[data-stage-theme=light]').click();
    await page.locator('label[for=showText]').click();
    await page.emulateMedia({ reducedMotion:'reduce' }); await page.waitForTimeout(100);
    await hoverOption(5);
    const reduced = await state(); assert.equal(reduced.reducedMotion,true); assert.equal(reduced.moving,false); assert.equal(reduced.position,5);
    assert.ok(reduced.cards.every(item => item.angle === 0));
    const fades = await root.evaluate(node => node.getAnimations({ subtree:true }).map(animation => Object.keys(animation.effect.getKeyframes()[0]).filter(key => !['offset','easing','composite','computedOffset'].includes(key))).flat());
    assert.ok(fades.length > 0 && fades.every(key => key === 'opacity'),'only opacity fades: ' + fades);
    assert.equal(await label('name'),'Daydream');
    const box = await root.locator('.hanging-card.is-active').boundingBox();
    await page.mouse.move(box.x - 40,box.y + 40); await page.mouse.move(box.x + box.width + 40,box.y + 40,{ steps:6 });
    assert.equal((await state()).moving,false);
    await page.mouse.move(box.x - 60,box.y + box.height / 2); await page.waitForTimeout(1800);
    const fadeIn = page.evaluate(() => new Promise(resolve => {
        const samples = [], start = performance.now();
        const frame = () => {
            const strand = [...document.querySelectorAll('#hanging-carousel .hanging-string')].find(item => getComputedStyle(item).visibility === 'visible');
            if (strand) samples.push({ opacity:Number(getComputedStyle(strand).opacity),width:Math.hypot(...['a','b'].map(key => new DOMMatrix(getComputedStyle(strand).transform)[key])) });
            if (performance.now() - start < 700) requestAnimationFrame(frame); else resolve(samples);
        };
        requestAnimationFrame(frame);
    }));
    await page.mouse.move(box.x + box.width / 2,box.y + box.height + 60);
    const reducedStrand = await fadeIn, widest = Math.max(...reducedStrand.map(sample => sample.width));
    assert.ok(reducedStrand.some(sample => sample.opacity > 0 && sample.opacity < 1),'reduced-motion strand fades in');
    assert.ok(reducedStrand.every(sample => sample.width > widest * .9),'reduced-motion strand does not thicken');
    assert.equal((await state()).moving,false);
    await page.locator('#preview-panel').screenshot({ path:path.join(output,'reduced-motion.png') });
    await page.emulateMedia({ reducedMotion:'no-preference' }); await hoverOption(6); assert.equal((await state()).moving,true); await still();
    pass('reduced motion: instant project change with opacity-only fades, strands fade in without thickening, no swing or breeze; normal motion returns');

    const mobile = await browser.newContext({ viewport:{ width:390,height:844 },isMobile:true,hasTouch:true,reducedMotion:'no-preference' });
    const phone = await mobile.newPage(); observe(phone); await phone.goto(detail); await phone.locator('body[data-library-ready=true]').waitFor();
    const phoneRoot = phone.locator('#hanging-carousel'); await phoneRoot.scrollIntoViewIfNeeded(); await phone.waitForTimeout(600);
    assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const phoneHidden = await phoneRoot.evaluate(node => { const box = node.getBoundingClientRect(), card = node.querySelector('.hanging-card.is-active').getBoundingClientRect(), scene = node.querySelector('.hanging-scene').getBoundingClientRect(); return { dx:card.x + card.width / 2 - box.x - box.width / 2,full:Math.abs(scene.bottom - box.bottom) < 1,text:[...node.querySelectorAll('.hanging-meta,.hanging-list')].some(item => getComputedStyle(item).display !== 'none') }; });
    assert.ok(Math.abs(phoneHidden.dx) < 2 && phoneHidden.full && !phoneHidden.text,'narrow and text hidden: centred full-height chain, no caption band');
    await phone.screenshot({ path:path.join(output,'mobile-text-hidden.png') });
    await phone.locator('label[for=showText]').tap(); await phoneRoot.scrollIntoViewIfNeeded(); await phone.waitForTimeout(300);
    const layout = await phoneRoot.evaluate(node => {
        const rect = element => element.getBoundingClientRect();
        const list = rect(node.querySelector('.hanging-list')), card = rect(node.querySelector('.hanging-card.is-active')), scene = rect(node.querySelector('.hanging-scene'));
        return { listLeft:list.left,cardRight:card.right,sceneBottom:scene.bottom,labels:[...node.querySelectorAll('.hanging-field')].map(field => rect(field).top) };
    });
    assert.ok(layout.listLeft > layout.cardRight,'compact list stays clear of the active card');
    assert.ok(layout.labels.every(top => top >= layout.sceneBottom - 1),'labels sit in their own caption band');
    await phone.screenshot({ path:path.join(output,'mobile.png') });
    await phone.locator('.hanging-option').nth(2).tap();
    assert.equal(await phoneRoot.evaluate(node => node.libraryComponent.inspect().target),2);
    await phone.waitForFunction(() => !document.querySelector('#hanging-carousel').libraryComponent.inspect().moving,null,{ timeout:8000 });
    const neighbour = await phoneRoot.evaluate(lowerCardPoint);
    await phone.touchscreen.tap(neighbour.x,neighbour.y);
    assert.equal(await phoneRoot.evaluate(node => node.libraryComponent.inspect().target),3);
    await phone.waitForFunction(() => !document.querySelector('#hanging-carousel').libraryComponent.inspect().moving,null,{ timeout:8000 });
    const session = await mobile.newCDPSession(phone), stageBox = await phoneRoot.boundingBox(), before = await phone.evaluate(() => scrollY);
    const x = stageBox.x + stageBox.width * .4, y = stageBox.y + stageBox.height * .6;
    await session.send('Input.dispatchTouchEvent',{ type:'touchStart',touchPoints:[{ x,y }] });
    for (let i = 1; i <= 8; i++) await session.send('Input.dispatchTouchEvent',{ type:'touchMove',touchPoints:[{ x,y:y - i * 18 }] });
    await session.send('Input.dispatchTouchEvent',{ type:'touchEnd',touchPoints:[] }); await phone.waitForTimeout(400);
    assert.ok(await phone.evaluate(() => scrollY) > before + 40,'vertical touch scroll passes through the carousel');
    await mobile.close(); pass('390px: text hidden by default (centred chain), with text: compact layout clear of the list, real taps on list and neighbour card, page touch scroll kept, no horizontal overflow');
    assert.deepEqual(report.errors,[]); assert.deepEqual(report.badResponses,[]); pass('no page errors or failed resources');
}
main().catch(error => { report.failure = error.stack; console.error(error); process.exitCode = 1; }).finally(async () => {
    await fs.mkdir(output,{ recursive:true }); await fs.writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2)); await browser?.close();
});
