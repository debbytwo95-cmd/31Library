const { chromium } = require('../single-web/components/gallery/fan-gallery-studio/node_modules/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises'), path = require('node:path');
const base = 'http://127.0.0.1:8181/31Library/', relative = 'single-web/components/gallery/fan-gallery-studio/';
const out = path.resolve(relative, 'verification'), report = { checks: [], errors: [], badResponses: [], nativeTransitionAborts: [] };
const pass = text => { report.checks.push(text); console.log('PASS:', text); };
let browser;
const transforms = page => page.locator('.fan-gallery-card').evaluateAll(ns => ns.map(n => n.style.transform).join('|'));
const settle = page => page.waitForFunction(() => !document.querySelector('.fan-gallery-stage.is-moving'));
async function unzip(download) {
    const bytes = await fs.readFile(await download.path()), files = {}; let offset = 0;
    while (bytes.readUInt32LE(offset) === 0x04034b50) {
        const size=bytes.readUInt32LE(offset+18), nl=bytes.readUInt16LE(offset+26), el=bytes.readUInt16LE(offset+28), name=bytes.subarray(offset+30,offset+30+nl).toString(), start=offset+30+nl+el;
        files[name]=bytes.subarray(start,start+size);offset=start+size;
    }
    return files;
}
(async () => {
    await fs.mkdir(out, { recursive: true });
    browser = await chromium.launch({ channel: 'msedge', headless: true });
    const context = await browser.newContext({ viewport: { width: 1440, height: 1050 }, permissions: ['clipboard-read', 'clipboard-write'], acceptDownloads: true });
    // Saving verification artifacts must not trigger live-server to reload the page under test.
    await context.routeWebSocket('**/*', socket => socket.close());
    const page = await context.newPage();
    page.on('pageerror', e => { if (e.message.includes('ViewTransition opt-in disabled')) report.nativeTransitionAborts.push(e.message); else report.errors.push(e.message); });
    page.on('response', r => { if (r.status() >= 400) report.badResponses.push([r.status(), r.url()]); });
    for (const entry of ['index.html', 'single-web/components/index.html']) {
        await page.goto(base + entry);
        await page.locator('[data-category="gallery"]').click(); await page.locator('#search').fill('Fan Gallery'); await page.locator('[data-filter="hover"]').click();
        const card = page.locator('[data-project="fan-gallery-studio"]'); await card.waitFor(); assert.equal(await page.locator('.card').count(), 1);
        const frame = page.frameLocator('[data-project="fan-gallery-studio"] iframe'); await frame.locator('.fan-gallery[data-ready="true"][data-state="finished"]').waitFor();
        const cards = frame.locator('.fan-gallery-card'), still = await cards.evaluateAll(ns => ns.map(n => n.style.transform).join('|'));
        await page.waitForTimeout(250); assert.equal(still, await cards.evaluateAll(ns => ns.map(n => n.style.transform).join('|')));
        await frame.locator('.fan-gallery-stage').hover(); await frame.locator('[aria-current="true"]').waitFor(); await page.waitForTimeout(500);
        assert.notEqual(still, await cards.evaluateAll(ns => ns.map(n => n.style.transform).join('|')));
        await page.locator('#search').hover(); await page.waitForTimeout(700); assert.equal(await frame.locator('[aria-current="true"]').count(), 0);
        assert.equal(await frame.locator('.stage-top').isVisible(), false);
        await card.locator('.card-info').click(); await page.waitForURL('**/gallery/fan-gallery-studio/index.html');
        await page.locator('.fan-gallery[data-ready="true"]').waitFor();
        await page.locator('.breadcrumbs a').first().click(); await page.waitForURL('**/index.html?**');
        assert.equal(await page.locator('#search').inputValue(), 'Fan Gallery');
        pass(entry + ': search, gallery category, hover filter, static cover, real hover/leave, open and return');
    }
    await page.goto(base + relative + 'index.html'); await page.locator('#fan-gallery').scrollIntoViewIfNeeded();
    await page.locator('.fan-gallery[data-state="finished"]').waitFor(); await settle(page);
    assert.equal(await page.locator('.fan-gallery-card').count(), 5); assert.equal(await page.locator('.fan-gallery-heading').count(), 0);
    assert.equal(await page.locator('.fan-gallery-card img').evaluateAll(ns => ns.filter(n => n.complete && n.naturalWidth).length), 5);
    await page.mouse.move(4, 4); await settle(page); await page.screenshot({ path: path.join(out, 'desktop.png') });
    const rest = await transforms(page); await page.waitForTimeout(300); assert.equal(rest, await transforms(page));
    await page.locator('.fan-gallery-stage').hover(); await page.locator('.fan-gallery-card[aria-current="true"]').waitFor(); await settle(page);
    assert.notEqual(rest, await transforms(page)); await page.screenshot({ path: path.join(out, 'hover.png') });
    await page.mouse.move(4, 4); await settle(page); assert.equal(await page.locator('[aria-current="true"]').count(), 0);
    pass('desktop: exact five project images, hidden title, scroll entrance, idle static, stable-slot hover and leave');
    const cards = page.locator('.fan-gallery-card'); await cards.first().focus(); await page.keyboard.press('ArrowRight'); assert.equal(await cards.nth(1).evaluate(n => n === document.activeElement), true);
    await page.keyboard.press('End'); assert.equal(await cards.last().evaluate(n => n === document.activeElement), true);
    await page.keyboard.press('Home'); assert.equal(await cards.first().evaluate(n => n === document.activeElement), true);
    await page.keyboard.press('Escape'); await settle(page); assert.equal(await page.locator('[aria-current="true"]').count(), 0);
    await cards.nth(2).focus(); await page.evaluate(() => window.dispatchEvent(new Event('blur'))); await settle(page); assert.equal(await page.locator('[aria-current="true"]').count(), 0);
    await cards.nth(3).focus(); await page.locator('.fan-gallery').dispatchEvent('pointercancel'); await settle(page); assert.equal(await page.locator('[aria-current="true"]').count(), 0);
    await page.locator('#preview-tab').focus(); await page.keyboard.press('ArrowRight'); assert.ok(await page.locator('#code-panel').isVisible()); await page.keyboard.press('Home'); assert.ok(await page.locator('#preview-panel').isVisible());
    pass('keyboard arrows, Home/End, Escape, window blur, pointer cancellation and workbench tab controls');
    for (const entrance of ['stack', 'deal', 'rise', 'flip', 'circular', 'deck']) {
        await page.locator('#entrance').selectOption(entrance); await page.locator('#replay').click();
        await page.locator('.fan-gallery[data-state="playing"]').waitFor();
        await page.locator('.fan-gallery[data-state="finished"]').waitFor(); await settle(page);
        assert.ok(await cards.evaluateAll(ns => ns.every(n => n.style.opacity === '1' && !n.style.transform.includes('NaN'))));
    }
    pass('all six entrances play and settle after the real replay button');
    await page.locator('#viewportStart').fill('45'); await page.waitForTimeout(100); assert.equal(await page.locator('.fan-gallery').getAttribute('data-state'), 'finished');
    await page.locator('#cardWidth').fill('210'); await page.locator('#spacing').fill('0.95'); await page.locator('#tilt').fill('28'); await page.locator('#lift').fill('70'); await page.locator('#stackFrom').selectOption('right'); await page.locator('#trigger').selectOption('manual');
    await page.locator('[data-stage-theme="dark"]').click(); await page.locator('#code-tab').click();
    await page.waitForFunction(() => document.querySelector('#source-code').textContent.includes('"cardWidth":210'));
    const code = await page.locator('#source-code').textContent();
    for (const expected of ['"spacing":0.95', '"tilt":28', '"lift":70', '"stackFrom":"right"', '"trigger":"manual"', 'data:image/jpeg;base64,', '#18181c']) assert.ok(code.includes(expected), expected);
    assert.ok(!code.includes('class="library-header"') && !code.includes('id="controls"'));
    await page.locator('#copy-code').click(); await page.waitForFunction(() => document.querySelector('.delivery-status').textContent.includes('已复制组件代码'));
    assert.equal((await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n'), code.replace(/\r\n/g, '\n'));
    await page.locator('#copy-prompt').click(); await page.waitForFunction(() => document.querySelector('#copy-prompt').dataset.copyState === 'copied');
    const prompt = await page.evaluate(() => navigator.clipboard.readText()); assert.ok(prompt.includes('"cardWidth": 210') && prompt.includes('"lift": 70') && prompt.includes('dark'));
    const downloadPromise = page.waitForEvent('download'); await page.locator('#download').click(); const files = await unzip(await downloadPromise);
    for (const file of ['index.html', 'component.html', 'Example.tsx', 'components/fan-layout.ts', 'components/fan-playback.ts', 'components/fan-motion.ts', 'components/viewport-playback.ts', 'LICENSE.reactdrops.txt', 'LICENSE.react.txt', 'LICENSE.react-dom.txt']) assert.ok(files[file], file);
    assert.ok(files['Example.tsx'].toString().includes('"cardWidth":210')); assert.ok(files['prompt.txt'].toString().includes('"lift": 70'));
    pass('changed geometry and theme synchronize to displayed code, real clipboard, prompt and downloaded source archive');
    await page.locator('#reset').click(); assert.equal(await page.locator('#cardWidth').inputValue(), '162'); assert.equal(await page.locator('#spacing').inputValue(), '0.69'); assert.equal(await page.locator('#trigger').inputValue(), 'scroll');
    assert.equal(await page.locator('#preview-panel').getAttribute('data-theme'), 'dark'); assert.ok(await page.locator('#code-panel').isVisible());
    await page.locator('#preview-tab').click(); await page.locator('#fan-gallery').scrollIntoViewIfNeeded(); await settle(page);
    assert.equal(await page.locator('.fan-gallery').getAttribute('data-state'), 'finished'); assert.equal(await page.locator('[aria-current="true"]').count(), 0);
    await page.waitForTimeout(250); assert.equal(await page.locator('.fan-gallery').getAttribute('data-state'), 'finished');
    pass('reset restores requested defaults and static fan without replay, preserves dark theme and code tab');
    await page.reload(); await page.locator('.fan-gallery[data-ready="true"]').waitFor(); pass('refresh and relative resources under /31Library/');
    // Paste the actual clipboard component into a host page and mount two independent instances.
    const fixture = await context.newPage();
    await fixture.evaluate(() => {
        const frames = new Set(), observers = new Set(), listeners = new Set(); window.cleanup = { frames, observers, listeners };
        const raf = requestAnimationFrame, caf = cancelAnimationFrame;
        window.requestAnimationFrame = fn => { const id = raf(t => { frames.delete(id); fn(t); }); frames.add(id); return id; };
        window.cancelAnimationFrame = id => { frames.delete(id); caf(id); };
        for (const name of ['ResizeObserver', 'IntersectionObserver']) { const Original = window[name]; window[name] = class extends Original { observe(...args) { observers.add(this); return super.observe(...args); } disconnect() { observers.delete(this); return super.disconnect(); } }; }
        // Playwright injects its own pointer hit-target interceptor after focus(); it belongs to the test runner.
        for (const target of [document, window]) { const add=target.addEventListener.bind(target), remove=target.removeEventListener.bind(target);target.addEventListener=(type,fn,...args)=>{if(['blur','resize','pointerdown','visibilitychange'].includes(type) && !String(fn).includes('_hitTargetInterceptor'))listeners.add(fn);return add(type,fn,...args);};target.removeEventListener=(type,fn,...args)=>{if(['blur','resize','pointerdown','visibilitychange'].includes(type))listeners.delete(fn);return remove(type,fn,...args);}; }
    });
    await fixture.setContent('<style>.host-button{color:rgb(1,2,3)}</style><button class="host-button">Existing page</button><main>' + code + '</main>');
    await fixture.locator('.fan-gallery[data-ready="true"]').waitFor();
    await fixture.addScriptTag({ content: code.match(/<script>([\s\S]*)<\/script>/)[1] });
    await fixture.locator('.fan-gallery[data-ready="true"]').waitFor();
    await fixture.evaluate(() => {
        const first=document.querySelector('[data-library-fan-gallery]'),other=document.createElement('div');document.body.append(other);other.style.width='100%';const items=[...first.querySelectorAll('img')].map(n=>({src:n.src,alt:n.alt}));
        window.a=LibraryFanGallery.mount(first,{trigger:'manual'},items);window.b=LibraryFanGallery.mount(other,{trigger:'manual',stackFrom:'right'},items);a.finish();b.finish();
    });
    await fixture.locator('.fan-gallery[data-ready="true"]').nth(1).waitFor(); await fixture.waitForTimeout(100);
    assert.equal(await fixture.locator('.host-button').evaluate(n => getComputedStyle(n).color), 'rgb(1, 2, 3)');
    await fixture.locator('.fan-gallery-card').nth(2).focus(); await fixture.waitForTimeout(500);
    assert.equal(await fixture.locator('.fan-gallery').first().locator('[aria-current="true"]').count(), 1); assert.equal(await fixture.locator('.fan-gallery').nth(1).locator('[aria-current="true"]').count(), 0);
    await fixture.evaluate(() => a.update({cardWidth:190})); assert.equal(await fixture.evaluate(() => b.getConfig().cardWidth), 162);
    await fixture.evaluate(() => { a.destroy(); a.play(); a.update({tilt:10}); }); assert.equal(await fixture.locator('.fan-gallery').count(), 1);
    await fixture.evaluate(() => b.destroy()); await fixture.waitForTimeout(100);
    assert.deepEqual(await fixture.evaluate(() => Object.fromEntries(Object.entries(cleanup).map(([k,v])=>[k,v.size]))), { frames:0, observers:0, listeners:0 }); await fixture.close();
    pass('actual copied code in an existing page: independent instances, isolated host styles, repeated mount and full destroy cleanup');
    const offline = await context.newPage(); await offline.route('**/*', route => route.abort()); await offline.setContent(files['index.html'].toString());
    await offline.locator('.fan-gallery[data-ready="true"]').waitFor();
    assert.equal(await offline.locator('.fan-gallery').getAttribute('data-state'),'idle'); await offline.locator('[data-fan-play]').click(); await offline.locator('.fan-gallery[data-state="finished"]').waitFor();
    await offline.waitForFunction(() => [...document.querySelectorAll('.fan-gallery-card img')].every(n => n.complete && n.naturalWidth));
    await offline.close(); pass('downloaded example works offline with embedded images, React and manual playback trigger');
    const playback = await context.newPage(); await playback.setContent(files['index.html'].toString()); await playback.locator('.fan-gallery[data-ready="true"]').waitFor();
    await playback.evaluate(() => {
        const element=document.querySelector('[data-library-fan-gallery]'),items=[...element.querySelectorAll('img')].map(n=>({src:n.src,alt:n.alt}));
        element.parentElement.style.marginTop='1400px';window.scrollTo(0,0);window.playItems=items;window.playRoot=element;window.playAPI=LibraryFanGallery.mount(element,{trigger:'scroll',once:false},items);
    });
    await playback.locator('.fan-gallery[data-state="idle"]').waitFor(); await playback.mouse.wheel(0,1600); await playback.locator('.fan-gallery[data-state="finished"]').waitFor();
    await playback.mouse.wheel(0,-2200); await playback.locator('.fan-gallery[data-state="idle"]').waitFor(); await playback.mouse.wheel(0,1600); await playback.locator('.fan-gallery[data-state="finished"]').waitFor();
    await playback.mouse.wheel(0,-2200); await playback.locator('.fan-gallery[data-state="idle"]').waitFor();
    await playback.evaluate(() => {window.playAPI=LibraryFanGallery.mount(playRoot,{trigger:'scroll',once:true},playItems);});
    await playback.locator('.fan-gallery[data-state="idle"]').waitFor(); await playback.mouse.wheel(0,1600); await playback.locator('.fan-gallery[data-state="finished"]').waitFor();
    await playback.mouse.wheel(0,-2200); await playback.waitForTimeout(250); assert.equal(await playback.locator('.fan-gallery').getAttribute('data-state'),'finished');
    await playback.evaluate(() => { window.playAPI=LibraryFanGallery.mount(playRoot,{trigger:'hover'},playItems); }); await playback.locator('.fan-gallery[data-state="idle"]').waitFor();
    await playback.locator('.fan-gallery').hover(); await playback.locator('.fan-gallery[data-state="finished"]').waitFor(); await playback.evaluate(()=>playAPI.destroy()); await playback.close();
    pass('real scroll triggers repeat only with once=false; once=true survives exit; hover trigger remains functional');
    const mobileContext = await browser.newContext({ viewport:{width:390,height:844}, isMobile:true, hasTouch:true }); const mobile = await mobileContext.newPage();
    await mobileContext.routeWebSocket('**/*', socket => socket.close());
    await mobile.goto(base+relative+'index.html'); await mobile.locator('#fan-gallery').scrollIntoViewIfNeeded(); await mobile.locator('.fan-gallery[data-state="finished"]').waitFor(); await settle(mobile);
    assert.ok(await mobile.evaluate(() => document.documentElement.scrollWidth<=innerWidth)); await mobile.screenshot({path:path.join(out,'mobile.png')});
    // Touch browsers adjust narrow-edge hits toward nearby larger targets; tap the fully exposed front card.
    await mobile.locator('.fan-gallery-card').first().tap(); await mobile.locator('.fan-gallery-card[aria-current="true"]').waitFor();
    await mobile.locator('.intro').tap(); await settle(mobile); assert.equal(await mobile.locator('[aria-current="true"]').count(),0);
    pass('390px responsive layout without horizontal overflow; real touch selection and outside-tap dismissal'); await mobileContext.close();
    const reducedContext=await browser.newContext({viewport:{width:1200,height:900},reducedMotion:'reduce'}), reduced=await reducedContext.newPage();
    await reduced.goto(base+relative+'index.html');await reduced.locator('#fan-gallery').scrollIntoViewIfNeeded();await reduced.locator('.fan-gallery[data-state="finished"]').waitFor();
    const frozen=await transforms(reduced);await reduced.locator('#replay').click();await reduced.waitForTimeout(150);assert.equal(frozen,await transforms(reduced));assert.equal(await reduced.locator('.fan-gallery-stage.is-moving').count(),0);
    await reduced.locator('.fan-gallery-card').nth(2).focus();assert.equal(await reduced.locator('[aria-current="true"]').count(),1);assert.equal(await reduced.locator('.fan-gallery-stage.is-moving').count(),0);
    pass('reduced motion shows final fan, replay stays static and focus responds without animation');await reducedContext.close();
    assert.deepEqual(report.errors,[]);assert.deepEqual(report.badResponses,[]);pass('no component page errors or HTTP 4xx/5xx during both-index navigation and workbench use');
    await fs.writeFile(path.join(out,'browser-report.json'),JSON.stringify(report,null,2));await context.close();await browser.close();
})().catch(async error=>{console.error(error);report.failure=String(error.stack||error);await fs.mkdir(out,{recursive:true});await fs.writeFile(path.join(out,'browser-report.json'),JSON.stringify(report,null,2));if(browser)await browser.close();process.exitCode=1;});
