/* Build and run npm run preview first. Real input, normal motion and standalone delivery. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const { pathToFileURL } = require('node:url');
const readCodeDocument = require('./read-code-document.cjs');
const { writeExample } = require('./code-document-example.cjs');
const base = process.argv[2] || 'http://127.0.0.1:8181/31Library/';
const relative = 'single-web/components/section-transition/gradient-section-studio/index.html';
const detail = new URL(relative, base).href, output = path.resolve(__dirname, '../output/gradient-section');
const report = { checks: [], errors: [], badResponses: [], motion: [] };
let browser, server;
const pass = value => { report.checks.push(value); console.log('PASS:', value); };
async function main() {
    await fs.mkdir(output, { recursive: true });
    browser = await chromium.launch({ headless: true, ...(process.platform === 'win32' ? { channel: 'msedge' } : {}) });
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'no-preference', permissions: ['clipboard-read', 'clipboard-write'], acceptDownloads: true });
    const observe = page => {
        page.on('pageerror', error => report.errors.push(error.message));
        page.on('response', response => { if (response.status() >= 400) report.badResponses.push([response.status(), response.url()]); });
    };
    const page = await context.newPage(); observe(page);
    const ready = () => page.locator('body[data-library-ready=true]').waitFor();
    const root = page.locator('#gradient-section');
    const state = () => root.evaluate(n => n.libraryComponent.getState());
    const waitProgress = (min, max = 1) => page.waitForFunction(([min, max]) => {
        const p = document.getElementById('gradient-section').libraryComponent.getState().progress;
        return p >= min && p <= max;
    }, [min, max]);
    const range = async (id, value) => page.locator('#' + id).evaluate((n, value) => { n.value = value; n.dispatchEvent(new Event('input', { bubbles: true })); }, String(value));
    const color = () => root.locator('canvas').evaluate(n => [...n.getContext('2d').getImageData(Math.floor(n.width / 2), Math.floor(n.height / 2), 1, 1).data]);
    for (const entry of ['index.html', 'single-web/components/index.html']) {
        await page.goto(new URL(entry, base).href); await ready();
        await page.locator('.library-nav-item').filter({ hasText: '区块' }).click();
        assert.equal(await page.locator('[data-category=section-transition]').count(), 0);
        await page.locator('.library-nav-item').filter({ hasText: '组件' }).click();
        await page.locator('[data-category=section-transition]').click();
        await page.locator('#search').fill('Gradient Section');
        await page.locator('[data-filter=scroll]').click();
        assert.equal(await page.locator('.card').count(), 1);
        const card = page.locator('[data-project=gradient-section-studio]');
        const cover = card.frameLocator('iframe');
        await cover.locator('body[data-library-ready=true]').waitFor();
        await page.mouse.move(0, 0);
        await cover.locator('#gradient-section').evaluate(n => n.libraryComponent.reset());
        await page.waitForTimeout(100);
        assert.equal(await cover.locator('#gradient-section').getAttribute('data-progress'), '0.0000');
        await cover.locator('#gradient-section').hover();
        await page.waitForTimeout(120);
        const p = Number(await cover.locator('#gradient-section').getAttribute('data-progress'));
        assert.ok(p > 0, 'cover reacts to actual pointer entry; progress=' + p);
        await page.locator('#search').hover();
        await page.waitForTimeout(150);
        assert.equal(await cover.locator('#gradient-section').getAttribute('data-progress'), '0.0000');
        assert.equal(await cover.locator('.stage-themes').isVisible(), false);
        assert.equal(await card.evaluate(n => getComputedStyle(n).boxShadow), 'none');
        if (entry === 'index.html') await cover.locator('#gradient-section').click(); else await card.locator('.card-info').click();
        await page.waitForURL(detail); await ready();
        assert.equal(await page.locator('.breadcrumbs a').first().textContent(), '组件');
        assert.equal(await page.locator('.library-nav-item.active').textContent(), '组件');
        await page.reload(); await ready();
        await page.locator('.breadcrumbs a').first().click(); await ready();
        assert.equal(await page.locator('#search').inputValue(), 'Gradient Section');
        assert.equal(await page.locator('[data-category=section-transition]').getAttribute('aria-pressed'), 'true');
        await page.reload(); await ready();
        assert.equal(await page.locator('.card').count(), 1);
        pass(entry + ': components navigation/group/search/filter, real cover entry/reset, cover/title jump, return/reload and subpath');
    }
    await page.goto(new URL('single-web/blocks/section-transition/gradient-section-studio/index.html?legacy=1#intro', base).href);
    await page.waitForURL(detail + '?legacy=1#intro'); await ready();
    pass('legacy detail redirects with query and fragment');
    await page.goto(detail); await ready(); await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(250);
    const initial = await state(); assert.equal(initial.progress, 0);
    await page.waitForTimeout(250); assert.equal((await state()).rendered, initial.rendered, 'no idle draw loop');
    const initialColor = await color();
    await page.screenshot({ path: path.join(output, 'desktop-start.png') });
    report.motion.push({ phase: 'initial', ...initial, color: initialColor });
    await root.hover(); const bounds = await root.boundingBox();
    await page.mouse.wheel(0, bounds.height * .4);
    await page.waitForFunction(() => {
        const s = document.getElementById('gradient-section').libraryComponent.getState();
        return s.targetProgress > .15 && s.progress > 0 && s.progress < s.targetProgress - .01 && s.pending;
    });
    const lag = await state(); report.motion.push({ phase:'inertial follow', ...lag });
    await page.waitForFunction(() => !document.getElementById('gradient-section').libraryComponent.getState().pending);
    const rest = await state(); assert.equal(rest.progress, rest.targetProgress); assert.equal(rest.velocity, 0);
    await page.waitForTimeout(180); assert.equal((await state()).rendered, rest.rendered);
    await page.mouse.wheel(0, -bounds.height * .3);
    await page.waitForFunction(() => {
        const s = document.getElementById('gradient-section').libraryComponent.getState();
        return s.targetProgress < .1 && s.progress > s.targetProgress + .005 && s.velocity < 0;
    });
    await page.waitForFunction(() => !document.getElementById('gradient-section').libraryComponent.getState().pending);
    await range('inertia', 0);
    await root.hover(); await page.mouse.wheel(0, bounds.height * .2);
    await page.waitForFunction(() => {
        const s = document.getElementById('gradient-section').libraryComponent.getState();
        return s.targetProgress > .1 && s.progress === s.targetProgress && !s.pending;
    });
    await page.locator('#reset').click(); await waitProgress(0, 0);
    assert.equal((await state()).velocity, 0);
    pass('inertia: visible scroll lag, finite settle and idle stop, immediate reversal, zero inertia direct follow and reset clears velocity');
    await range('inertia', 240); await range('elasticity', 100);
    await page.evaluate(() => {
        window.shapeFrames = []; window.shapeCaptures = {}; window.collectShape = true;
        function sample(time) {
            if (!window.collectShape) return;
            const root = document.getElementById('gradient-section'), s = root.libraryComponent.getState();
            window.shapeFrames.push({ time, ...s });
            const save = name => { if (!window.shapeCaptures[name]) window.shapeCaptures[name] = root.querySelector('canvas').toDataURL('image/png'); };
            if (s.targetProgress > .2 && s.targetProgress < .3) {
                if (s.shape.deformation > .12 && s.pending) save('stretched');
                if (!s.pending) save('relaxed');
            }
            if (s.targetProgress === 1) {
                if (s.progress > .85 && s.shape.exitArc > .2) save('closing');
                if (s.progress > .99 && s.shape.tailDepth > .1) save('tail-long');
                if (s.progress > .99 && s.shape.tailDepth <= .1 && s.shape.tailDepth > -.04) save('tail-middle');
                if (s.progress > .99 && s.shape.tailDepth <= -.04 && s.shape.tailDepth > -.2) save('tail-short');
                if (!s.pending) save('closed');
            }
            requestAnimationFrame(sample);
        }
        requestAnimationFrame(sample);
    });
    await root.hover(); await page.mouse.wheel(0, bounds.height * .45);
    await page.waitForFunction(() => {
        const s = document.getElementById('gradient-section').libraryComponent.getState();
        return s.targetProgress > .2 && s.shape.deformation > .1 && s.shape.entryArc > .75;
    });
    await page.locator('#preview-panel').screenshot({ path:path.join(output, 'shape-stretched.png') });
    await page.waitForFunction(() => {
        const s = document.getElementById('gradient-section').libraryComponent.getState(); return s.targetProgress > .2 && !s.pending;
    });
    const stretchedRest = await state();
    assert.equal(stretchedRest.shape.deformation, 0); assert.equal(stretchedRest.shape.entryArc, .65);
    await page.locator('#preview-panel').screenshot({ path:path.join(output, 'shape-relaxed.png') });
    await page.mouse.wheel(0, bounds.height * 3);
    await page.waitForFunction(() => {
        const s = document.getElementById('gradient-section').libraryComponent.getState();
        return s.targetProgress === 1 && s.progress > .9 && s.shape.exitArc > .15;
    });
    await page.locator('#preview-panel').screenshot({ path:path.join(output, 'shape-closing.png') });
    await page.waitForFunction(() => {
        const s = document.getElementById('gradient-section').libraryComponent.getState(); return s.targetProgress === 1 && !s.pending;
    });
    assert.equal((await state()).shape.exitArc, 0);
    assert.deepEqual(await color(), initialColor);
    await page.mouse.wheel(0, -bounds.height * .6);
    await page.waitForFunction(() => document.getElementById('gradient-section').libraryComponent.getState().shape.deformation < -.05);
    await page.locator('#reset').click(); await waitProgress(0, 0);
    await page.waitForFunction(() => !document.getElementById('gradient-section').libraryComponent.getState().pending);
    const shapeFrames = await page.evaluate(() => { window.collectShape = false; return window.shapeFrames; });
    const captures = await page.evaluate(() => window.shapeCaptures);
    for (const name of ['stretched','relaxed','closing','tail-long','tail-middle','tail-short','closed']) {
        assert.ok(captures[name], name + ': captured actual canvas in the matching animation frame');
        await fs.writeFile(path.join(output,'shape-' + name + '.png'), Buffer.from(captures[name].split(',')[1], 'base64'));
    }
    assert.notEqual(captures.stretched, captures.relaxed, 'stretched and settled contour pixels differ');
    assert.notEqual(captures.closing, captures.closed, 'long tail and completed contraction pixels differ');
    const lingeringTail = shapeFrames.filter(s => s.targetProgress === 1 && s.progress > .99 && s.shape.tailDepth > -.2);
    report.shapeFrames = shapeFrames;
    report.tailRecovery = { visibleMs:lingeringTail.at(-1).time - lingeringTail[0].time, frames:lingeringTail.length };
    assert.ok(lingeringTail.length >= 3, 'several distinct tail-recovery frames remain after the body has nearly stopped');
    assert.ok(report.tailRecovery.visibleMs >= 160, 'the stretched tail slowly recovers after the body reaches its endpoint');
    assert.ok(lingeringTail.every(s => s.shape.exitPower <= 1.15), 'outgoing tail stays broad rather than pinching to a point');
    const nearRest = shapeFrames.find(s => s.targetProgress > .2 && s.targetProgress < .3 && Math.abs(s.progress - s.targetProgress) < .003 && Math.abs(s.shape.deformation) > .005);
    assert.ok(nearRest, 'contour keeps relaxing after the body nearly reaches the same progress');
    assert.ok(shapeFrames.some(s => s.shape.entryPower > 2.1), 'stretch changes contour width as well as arc height');
    assert.ok(shapeFrames.some(s => s.targetProgress === 1 && s.shape.exitArc > .3), 'ending has a long outgoing arc before flattening');
    assert.ok(shapeFrames.every(s => [s.progress, ...Object.values(s.shape)].every(Number.isFinite)));
    report.shapeFrames = shapeFrames;
    report.motion.push({ phase:'same-progress contour recovery', ...nearRest });
    assert.equal((await state()).shape.deformation, 0);
    pass('shape inertia: centre/rim stretch, changing width, same-progress relaxation, independent end-arc flattening, reverse deformation and immediate reset');
    await root.hover();
    await page.mouse.wheel(0, bounds.height * .6); await waitProgress(.2, .4);
    report.motion.push({ phase: 'leading edge', ...await state(), color: await color() });
    assert.notDeepEqual(await color(), initialColor);
    await page.locator('#preview-panel').screenshot({ path: path.join(output, 'motion-leading.png') });
    await page.mouse.wheel(0, bounds.height * .4); await waitProgress(.45, .6);
    const dark = await color(); assert.ok(dark[0] < 40 && dark[1] < 45 && dark[2] < 40, 'curve fully covers middle frame');
    report.motion.push({ phase: 'covered', ...await state(), color: dark });
    await page.mouse.wheel(0, bounds.height * .65); await waitProgress(.75, .9);
    await page.locator('#preview-panel').screenshot({ path: path.join(output, 'motion-trailing.png') });
    report.motion.push({ phase: 'trailing edge', ...await state(), color: await color() });
    await page.mouse.wheel(0, bounds.height); await waitProgress(.999);
    await page.waitForFunction(() => !document.getElementById('gradient-section').libraryComponent.getState().pending);
    assert.equal(await root.locator('.gs-second').getAttribute('aria-hidden'), 'false');
    assert.equal(await root.locator('.gs-first').getAttribute('aria-hidden'), 'true');
    await page.screenshot({ path: path.join(output, 'desktop-end.png') });
    await page.mouse.wheel(0, -bounds.height * 3); await waitProgress(0, .001);
    assert.deepEqual(await color(), initialColor);
    await root.locator('.gs-first button').click(); await page.waitForTimeout(100);
    const moving = await state(); assert.ok(moving.progress > 0 && moving.progress < 1);
    await waitProgress(.999);
    await root.locator('.gs-second button').click(); await waitProgress(0, .001);
    pass('normal motion: native wheel leading/covered/trailing/end, reverse reset, real button smooth navigation and idle stop');
    await root.focus(); await page.keyboard.press('End'); await waitProgress(.999);
    await page.keyboard.press('Home'); await waitProgress(0, .001);
    await page.keyboard.press('PageDown'); await waitProgress(.3, .5);
    await page.keyboard.press('PageUp'); await waitProgress(0, .001);
    await page.keyboard.press('ArrowDown'); await waitProgress(.03, .1);
    await root.dispatchEvent('pointercancel');
    const cancelled = await state(); await page.waitForTimeout(200);
    assert.ok(Math.abs((await state()).progress - cancelled.progress) < .01);
    await page.locator('#reset').click(); await waitProgress(0, .001);
    pass('keyboard End/Home/PageDown/PageUp/arrows and cancelled navigation');
    for (const [key, value] of Object.entries({ curve: 28, softness: 35, distance: 350, inertia: 280, elasticity:45, recovery:950, glow: '#9d73ab', paper: '#f4eae1', ink: '#24162c' })) await range(key, value);
    await page.locator('#first').fill('Autumn <literal>');
    assert.equal(await root.locator('literal').count(), 0);
    await page.locator('[data-stage-theme=dark]').click();
    await page.locator('#code-tab').click();
    await page.waitForFunction(() => document.getElementById('source-code').textContent.includes('"curve":28'));
    const { code, markdown } = await readCodeDocument(page);
    for (const value of ['"curve":28', '"distance":350', '"softness":35', '"inertia":280', '"elasticity":45', '"recovery":950', '#9d73ab', 'Autumn <literal>', 'data:font/ttf;base64,', 'Inter font license']) assert.ok(code.includes(value), value);
    assert.ok(!code.includes('class="main-shell"'));
    await page.locator('#copy-prompt').click();
    await page.waitForFunction(() => document.getElementById('copy-prompt').dataset.copyState === 'copied');
    const prompt = await page.evaluate(() => navigator.clipboard.readText());
    assert.ok(prompt.includes('属于组件 / 区块转场'));
    assert.ok(prompt.includes('"curve":28') && prompt.includes('"inertia":280') && prompt.includes('"elasticity":45') && prompt.includes('"recovery":950') && prompt.includes('临界阻尼') && prompt.includes('长弧变浅、展平再退出') && prompt.includes('#9d73ab') && prompt.includes('无自动循环'));
    await fs.writeFile(path.join(output, 'gradient-section-component.md'), markdown);
    await fs.writeFile(path.join(output, 'prompt.txt'), prompt);
    await writeExample(path.join(output, 'gradient-section.html'), code);
    await page.locator('#reset').click();
    assert.equal(await page.locator('#code-panel').isVisible(), true);
    assert.equal(await page.locator('#preview-panel').getAttribute('data-theme'), 'dark');
    assert.equal(await root.evaluate(n => n.libraryComponent.getConfig().curve), 65);
    await page.locator('#preview-tab').click();
    const footer = await page.locator('.settings-footer').boundingBox();
    await page.locator('.settings-scroll').evaluate(n => { n.scrollTop = n.scrollHeight; });
    assert.deepEqual(await page.locator('.settings-footer').boundingBox(), footer);
    const layout = await page.evaluate(() => ({ width: document.querySelector('.settings').getBoundingClientRect().width,
        gap: document.querySelector('.settings-foot').getBoundingClientRect().top - document.getElementById('copy-prompt').getBoundingClientRect().bottom,
        bottom: document.querySelector('.workspace').getBoundingClientRect().bottom }));
    assert.equal(layout.width, 360); assert.equal(layout.gap, 10); assert.equal(layout.bottom, 980);
    pass('edited parameters/literal text in document and actual copied prompt, embedded font/license, reset keeps theme/tab, fixed footer and desktop layout');
    const offline = await context.newPage(); observe(offline);
    await offline.route('http**/*', route => route.abort());
    await offline.goto(pathToFileURL(path.join(output, 'gradient-section.html')).href);
    await offline.locator('.gs-canvas').waitFor();
    await offline.locator('.gs-first button').click();
    await offline.waitForFunction(() => document.querySelector('.library-gradient-section').libraryComponent.getState().progress > .999);
    assert.equal(await offline.locator('.library-gradient-section').evaluate(n => n.libraryComponent.getConfig().curve), 28);
    await offline.close();
    const embedded = await context.newPage(); observe(embedded);
    const duplicate = code.replace(/(<div class="library-gradient-section"[^>]*><\/div>)/, '$1$1');
    await embedded.setContent('<!doctype html><h1>Existing page</h1><button id="existing">Existing control</button>' + duplicate);
    const instances = embedded.locator('.library-gradient-section'); assert.equal(await instances.count(), 2);
    await instances.nth(0).locator('.gs-first button').click();
    await embedded.waitForFunction(() => document.querySelector('.library-gradient-section').libraryComponent.getState().progress > .999);
    assert.equal(await instances.nth(1).getAttribute('data-progress'), '0.0000');
    assert.equal(await embedded.locator('#existing').evaluate(n => getComputedStyle(n).borderRadius), '0px');
    await instances.nth(0).evaluate(n => { window.old = n.libraryComponent; LibraryGradientSection.mount(n, { first:'Remounted' }); window.old.update({ first:'Stale' }); window.old.go(true); });
    assert.equal(await instances.nth(0).locator('.gs-first h2').textContent(), 'Remountedthe high moor');
    await embedded.waitForFunction(() => document.querySelector('.library-gradient-section').dataset.progress === '0.0000');
    assert.equal(await instances.nth(0).getAttribute('data-progress'), '0.0000');
    await instances.nth(0).evaluate(n => n.libraryComponent.destroy());
    assert.equal(await instances.nth(0).locator('*').count(), 0);
    await instances.nth(1).locator('.gs-first button').click();
    await embedded.waitForFunction(() => document.querySelectorAll('.library-gradient-section')[1].libraryComponent.getState().progress > .999);
    assert.equal(await instances.nth(0).evaluate(n => n.libraryComponent), undefined);
    await embedded.close();
    pass('exported code runs offline; existing page/two instances stay isolated, stale API safe, remount/destroy cleanup');
    await page.emulateMedia({ reducedMotion:'reduce' }); await page.locator('#reset').click();
    await root.locator('.gs-first button').click(); await waitProgress(.999);
    assert.equal((await state()).reducedMotion, true);
    assert.deepEqual(await color(), [240,241,235,255]);
    assert.equal(await root.locator('.gs-second').evaluate(n => n.style.transform), 'none');
    pass('reduced motion removes curved wipe and positional animation while keeping content navigation');
    const touchContext = await browser.newContext({ viewport:{ width:390, height:844 }, hasTouch:true, isMobile:true, reducedMotion:'no-preference' });
    const touch = await touchContext.newPage(); observe(touch);
    await touch.goto(detail); await touch.locator('body[data-library-ready=true]').waitFor();
    await touch.locator('#gradient-section').scrollIntoViewIfNeeded();
    const b = await touch.locator('#gradient-section').boundingBox();
    report.touchBounds = b;
    await touch.screenshot({ path:path.join(output, 'mobile-start.png') });
    const cdp = await touchContext.newCDPSession(touch);
    await cdp.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{ x:b.x+b.width/2, y:b.y+b.height*.8 }] });
    for (let i=1;i<=6;i++) {
        await cdp.send('Input.dispatchTouchEvent', { type:'touchMove', touchPoints:[{ x:b.x+b.width/2, y:b.y+b.height*(.8-i*.09) }] });
        await touch.waitForTimeout(35);
    }
    await cdp.send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] });
    await touch.waitForFunction(() => document.getElementById('gradient-section').libraryComponent.getState().progress > .05);
    await cdp.send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{ x:b.x+b.width/2, y:b.y+b.height/2 }] });
    await cdp.send('Input.dispatchTouchEvent', { type:'touchCancel', touchPoints:[] });
    await touch.locator('#reset').click();
    await touch.locator('.gs-first button').tap();
    await touch.waitForFunction(() => document.getElementById('gradient-section').libraryComponent.getState().progress > .999);
    assert.ok(await touch.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    assert.ok(await touch.locator('.settings-scroll').evaluate(n => n.clientHeight <= innerHeight * .6 + 1));
    await touch.screenshot({ path:path.join(output, 'mobile.png'), fullPage:true });
    await touchContext.close();
    pass('390px native touch swipe/tap/cancel, independent parameter scrolling and no horizontal overflow');
    const dist = process.argv[3] ? path.resolve(process.argv[3]) : path.resolve(__dirname, '../dist');
    server = http.createServer(async (req,res) => {
        try {
            const filename = path.resolve(dist, decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/31Library\//,''));
            if (!filename.startsWith(dist + path.sep)) { res.writeHead(403); res.end(); return; }
            const data = await fs.readFile(filename);
            res.writeHead(200, { 'Content-Type':({'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.ttf':'font/ttf','.woff2':'font/woff2'})[path.extname(filename)] || 'application/octet-stream' }); res.end(data);
        } catch { res.writeHead(404); res.end(); }
    });
    await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
    await page.goto('http://127.0.0.1:' + server.address().port + '/31Library/' + relative); await ready();
    assert.equal(await page.locator('meta[name=library-file-clipboard]').count(), 0);
    const staticDoc = await readCodeDocument(page); assert.equal(staticDoc.filename, 'gradient-section-component.md');
    pass('static production subpath downloads complete Markdown without local capability');
    assert.deepEqual(report.errors, []); assert.deepEqual(report.badResponses, []);
    await context.close();
}
main().catch(error => { report.failure = error.stack; console.error(error); process.exitCode = 1; }).finally(async () => {
    await fs.mkdir(output, { recursive:true }); await fs.writeFile(path.join(output,'report.json'), JSON.stringify(report,null,2));
    await browser?.close(); if (server) await new Promise(resolve => server.close(resolve));
});
