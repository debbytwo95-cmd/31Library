/* Build and run npm run preview first. Verify real browser input, motion phases and delivery. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const { pathToFileURL } = require('node:url');
const readCodeDocument = require('./read-code-document.cjs');
const { writeExample } = require('./code-document-example.cjs');
const base = process.argv[2] || 'http://127.0.0.1:8181/31Library/';
const relative = 'single-web/components/gallery/arc-flow-gallery-studio/index.html';
const detail = new URL(relative,base).href, output = path.resolve(__dirname,'../output/arc-flow-gallery');
const report = { checks:[],motion:{},errors:[],badResponses:[] };
const near = (a,b,e = .05) => Math.abs(a - b) < e;
const pass = name => { report.checks.push(name); console.log('PASS:',name); };
const defaults = { cardWidth:350,cardHeight:375,gap:10,curvature:70,corner:0,momentum:60,smoothing:14,dragSpeed:100,wheelSpeed:100,autoIntro:true,autoScroll:true,speed:60,direction:'left',clickOpen:true,introDuration:42,introRing:190,introCard:120 };
let browser, native, staticServer;
async function main() {
    await fs.mkdir(output,{ recursive:true });
    const launch = process.platform === 'win32' ? { channel:'msedge' } : {};
    browser = await chromium.launch({ headless:true,...launch,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
    const context = await browser.newContext({ viewport:{ width:1440,height:1000 },reducedMotion:'no-preference',permissions:['clipboard-read','clipboard-write'],acceptDownloads:true });
    const observe = page => {
        page.on('pageerror',error => report.errors.push(error.message));
        page.on('response',response => { if (response.status() >= 400) report.badResponses.push(response.url()); });
    };
    const page = await context.newPage(); observe(page);
    const ready = () => page.locator('body[data-library-ready=true]').waitFor();
    const root = page.locator('#arc-flow-gallery');
    const state = () => root.evaluate(node => node.libraryComponent.inspect());
    const settled = () => page.waitForFunction(() => !document.querySelector('#arc-flow-gallery').libraryComponent.inspect().moving);
    const range = async (id,value) => { await page.locator('#'+id).fill(String(value)); await page.locator('#'+id).dispatchEvent('input'); };

    for (const entry of ['index.html','single-web/components/index.html']) {
        await page.goto(new URL(entry,base).href); await ready();
        await page.locator('[data-category=gallery]').click(); await page.locator('#search').fill('Arc Flow');
        await page.locator('[data-filter=drag]').click(); assert.equal(await page.locator('.card').count(),1);
        const card = page.locator('[data-project=arc-flow-gallery-studio]');
        const cover = page.frameLocator('[data-project=arc-flow-gallery-studio] iframe');
        await cover.locator('body[data-library-ready=true]').waitFor();
        const coverRoot = cover.locator('#arc-flow-gallery');
        const coverState = () => coverRoot.evaluate(node => node.libraryComponent.inspect());
        await page.locator('#search').hover();
        await cover.locator('body').evaluate(() => new Promise(resolve => { const check = () => document.querySelector('#arc-flow-gallery').libraryComponent.inspect().loaded >= 12 ? resolve() : setTimeout(check,50); check(); }));
        const rest = await coverState(); assert.equal(rest.moving,false); assert.equal(rest.renderer,'webgl'); assert.equal(rest.autoScroll,false);
        await page.waitForTimeout(200); assert.equal((await coverState()).scroll,rest.scroll);
        const box = await card.locator('iframe').boundingBox();
        await page.mouse.move(box.x + box.width*.5,box.y + box.height*.5,{ steps:4 }); await page.waitForTimeout(400);
        const hovered = await coverState(); assert.equal(hovered.autoScroll,true); assert.ok(hovered.scroll > rest.scroll + 2,'cover hover moves the rail');
        assert.equal(await card.evaluate(node => getComputedStyle(node).boxShadow),'none');
        if (entry === 'index.html') await card.locator('iframe').screenshot({ path:path.join(output,'cover-hover.png') });
        await page.locator('#search').hover(); await page.waitForTimeout(60);
        const left = await coverState(); assert.equal(left.scroll,rest.scroll); assert.equal(left.moving,false); assert.equal(left.autoScroll,false);
        if (entry === 'index.html') await coverRoot.click({ position:{ x:Math.round(box.width/2),y:Math.round(box.height/2) } });
        else await card.locator('.card-info').click();
        await page.waitForURL(detail); await ready();
        await page.locator('.breadcrumbs a').first().click(); await ready();
        assert.equal(await page.locator('#search').inputValue(),'Arc Flow');
        await page.reload(); await ready(); assert.equal(await page.locator('.card').count(),1);
        pass(entry + ': category/search/filter, cover real hover flow and leave reset, cover/title navigation, return and refresh');
    }

    const sampleIntro = async prefix => {
        const phases = [];
        for (const [label,target] of [['ring',.25],['stack',.62],['spread',.82]]) {
            await page.waitForFunction(p => (document.querySelector('#arc-flow-gallery').libraryComponent.inspect().intro ?? 1) >= p,target,{ timeout:8000 });
            const snapshot = await state(); phases.push({ label,...snapshot });
            if (label === 'ring') {
                assert.ok(Number(await root.evaluate(node => node.querySelector('.arc-flow-veil').style.opacity)) > .9);
                const box = await root.boundingBox(); await page.mouse.move(box.x + box.width*.5,box.y + box.height*.5); await page.mouse.down(); await page.mouse.move(box.x + box.width*.2,box.y + box.height*.5,{ steps:4 }); await page.mouse.up();
                assert.equal((await state()).dragging,false,'drag is ignored during the intro');
            }
            await page.locator('#preview-panel').screenshot({ path:path.join(output,prefix + label + '.png') });
        }
        await page.waitForFunction(() => document.querySelector('#arc-flow-gallery').libraryComponent.inspect().intro === null,null,{ timeout:8000 });
        assert.equal(await root.evaluate(node => node.querySelector('.arc-flow-veil').style.opacity),'0');
        assert.ok(phases[0].intro < phases[1].intro && phases[1].intro < phases[2].intro);
        return phases;
    };

    // Opening the page plays the circle intro once, then the rail flows on its own.
    await page.goto(detail); await ready();
    assert.deepEqual(await root.evaluate(node => node.libraryComponent.getConfig()),defaults);
    for (const [key,value] of Object.entries(defaults)) {
        if (typeof value === 'number') assert.equal(await page.locator('#'+key).inputValue(),String(value));
    }
    assert.equal(await page.locator('#introDuration-output').textContent(),'4.2s');
    for (const id of ['autoIntro','autoScroll','clickOpen']) assert.equal(await page.locator('#'+id).isChecked(),true);
    assert.equal(await page.locator('#play-intro').textContent(),'重播圆环开场');
    assert.equal(await page.locator('[data-reference-source]').evaluateAll(nodes => nodes.every(node => node.hidden && !node.offsetParent)),true);
    assert.ok(!(await page.locator('.integration-notes').innerText()).includes('framer'));
    assert.ok((await state()).intro !== null,'intro starts on mount');
    report.motion.autoIntro = await sampleIntro('intro-');
    await page.waitForFunction(() => document.querySelector('#arc-flow-gallery').libraryComponent.inspect().loaded === 12);
    const flowing = await state(); assert.equal(flowing.renderer,'webgl'); assert.equal(flowing.moving,true);
    await page.waitForTimeout(400); assert.ok((await state()).scroll > flowing.scroll + 5,'auto flow continues after the intro');
    await page.locator('#preview-panel').screenshot({ path:path.join(output,'auto-flow.png') });
    pass('page open autoplays ring/stack/spread intro with veil fade, ignores drag during it, then flows left by default; defaults in controls and runtime');

    // Turning auto flow off stops the rail; replay runs the intro again on a real click.
    await page.locator('#autoScroll').uncheck(); await settled();
    const still = await state(); await page.waitForTimeout(300); assert.equal((await state()).scroll,still.scroll);
    await page.locator('#play-intro').click();
    report.motion.replay = await sampleIntro('replay-');
    const initial = await state(); assert.ok(near(initial.scroll,initial.pitch/2)); assert.equal(initial.moving,false);
    await page.locator('#preview-panel').screenshot({ path:path.join(output,'desktop-rest.png') });
    pass('auto flow toggle stops the rail; replay button reruns the intro and ends at the rail rest position');

    const box = await root.boundingBox(), cx = box.x + box.width/2, cy = box.y + box.height/2;
    await page.mouse.move(cx + 40,cy); await page.mouse.down();
    await page.mouse.move(cx - 160,cy,{ steps:10 });
    const during = await state(); assert.equal(during.dragging,true); assert.ok(during.target > initial.scroll + 150);
    await page.locator('#preview-panel').screenshot({ path:path.join(output,'dragging.png') });
    await page.mouse.move(cx - 220,cy,{ steps:4 }); await page.mouse.up(); const release = await state(); assert.equal(release.dragging,false);
    assert.ok(release.velocity > 1,'quick release keeps velocity');
    await page.waitForTimeout(120); const glide = await state(); assert.ok(glide.target > release.target,'inertia continues after release');
    await settled(); const end = await state(); await page.waitForTimeout(150); assert.equal((await state()).scroll,end.scroll);
    report.motion.drag = { initial,during,release,glide,end };
    pass('real mouse drag moves the rail, release glides with momentum, then stops completely');

    await page.mouse.move(cx,cy); const beforeWheel = await state(); await page.mouse.wheel(0,120); await settled();
    assert.ok((await state()).scroll > beforeWheel.scroll + 100,'vertical wheel scrolls the rail');
    await page.mouse.move(cx,box.y + 6); const outside = await state(); await page.mouse.wheel(0,120); await page.waitForTimeout(80);
    assert.equal((await state()).target,outside.target,'wheel outside the card band is ignored');
    await root.focus(); await page.keyboard.press('Home'); await settled();
    assert.ok(near((await state()).scroll,initial.pitch/2));
    await page.keyboard.press('ArrowRight'); await settled(); assert.ok(Math.abs((await state()).scroll - initial.pitch*1.5) < .05);
    await page.keyboard.press('ArrowLeft'); await settled(); assert.ok(Math.abs((await state()).scroll - initial.pitch/2) < .05);
    pass('wheel inside card band, ignored outside; ArrowLeft/Right snap by one card, Home returns');

    // Click to open: from the curved card bounds to a centred frame.
    await page.mouse.click(cx + initial.pitch/2,cy); await page.waitForTimeout(80);
    let popup = await state(); assert.equal(popup.popup,1);
    const frameMid = await root.locator('.arc-flow-frame').evaluate(node => node.getBoundingClientRect().width);
    await page.waitForTimeout(600);
    const frameEnd = await root.locator('.arc-flow-frame').evaluate(node => node.getBoundingClientRect().width);
    assert.ok(frameEnd > frameMid,'popup frame grows from the card');
    assert.equal(await page.evaluate(() => document.activeElement.className),'arc-flow-close');
    const closeBox = await root.locator('.arc-flow-close').boundingBox(), themeBox = await page.locator('.stage-themes').boundingBox();
    assert.ok(closeBox.y >= themeBox.y + themeBox.height,'close button clears the theme switch');
    assert.ok(await root.locator('.arc-flow-close-icon').evaluate(node => getComputedStyle(node).maskImage.includes('svg')));
    await page.locator('#preview-panel').screenshot({ path:path.join(output,'popup.png') });
    await page.keyboard.press('Escape'); await page.waitForTimeout(500);
    assert.equal((await state()).popup,null); assert.equal(await root.locator('.arc-flow-popup').count(),0);
    assert.equal(await page.evaluate(() => document.activeElement.id),'arc-flow-gallery');
    await page.mouse.click(cx - initial.pitch/2,cy); await page.waitForTimeout(650); assert.equal((await state()).popup,0);
    await root.locator('.arc-flow-close').click(); await page.waitForTimeout(500); assert.equal((await state()).popup,null);
    await page.locator('#clickOpen').uncheck(); await page.mouse.click(cx + initial.pitch/2,cy); await page.waitForTimeout(80); assert.equal((await state()).popup,null);
    await page.locator('#clickOpen').check();
    pass('click opens a FLIP popup with focus on the icon close button; Escape/close return to the rail; click-to-open toggle');

    await page.locator('#autoScroll').check(); await page.waitForTimeout(60); const flowStart = await state(); await page.waitForTimeout(500);
    assert.ok((await state()).scroll > flowStart.scroll + 5,'auto flow moves left');
    await page.locator('#direction').selectOption('right'); const rightStart = await state(); await page.waitForTimeout(400);
    assert.ok((await state()).scroll < rightStart.scroll - 5,'direction right reverses flow');
    await page.locator('#code-tab').click(); assert.equal((await state()).moving,false);
    await page.locator('#preview-tab').click(); await page.waitForTimeout(150); assert.equal((await state()).moving,true);
    await page.locator('#autoScroll').uncheck(); await settled();
    pass('auto flow toggle restarts it, direction reverses, code tab pauses and preview resumes');

    await range('cardWidth',260); await range('curvature',150); await range('corner',20); await range('gap',30); await range('introDuration',38);
    assert.equal(await page.locator('#introDuration-output').textContent(),'3.8s');
    await page.locator('[data-stage-theme=dark]').click();
    await page.locator('#preview-panel').screenshot({ path:path.join(output,'desktop-dark-edited.png') });
    await page.locator('#copy-prompt').click(); await page.waitForFunction(() => document.querySelector('#copy-prompt').dataset.copyState === 'copied');
    const prompt = await page.evaluate(() => navigator.clipboard.readText());
    assert.ok(prompt.includes('"cardWidth":260') && prompt.includes('"curvature":150') && prompt.includes('dark') && prompt.includes('playIntro') && prompt.includes('autoIntro'));
    await page.locator('#code-tab').click(); await page.waitForFunction(() => document.querySelector('#source-code').textContent.includes('"cardWidth":260'));
    const document = await readCodeDocument(page); await fs.writeFile(path.join(output,document.filename),document.markdown);
    assert.ok(document.code.includes('data:image/jpeg;base64,') && document.code.includes('data:image/svg+xml;base64,') && document.code.includes('"curvature":150') && document.code.includes('data-appearance="dark"'));
    assert.ok(document.code.includes('"autoIntro":true') && document.code.includes('"autoScroll":false'),'delivered code keeps current autoplay settings');
    assert.ok(!document.code.includes('../../../../assets/'),'delivered code has no repository-relative assets');
    const example = path.join(output,'arc-flow-gallery.html'); await writeExample(example,document.code);
    await page.locator('#reset').click(); assert.equal(await page.locator('#code-panel').isVisible(),true);
    assert.equal(await page.locator('#preview-panel').getAttribute('data-theme'),'dark');
    assert.deepEqual(await root.evaluate(node => node.libraryComponent.getConfig()),defaults);
    assert.equal(await page.locator('#cardWidth').inputValue(),'350'); assert.equal(await page.locator('#autoScroll').isChecked(),true);
    pass('copied prompt and code document carry edited parameters, theme, embedded images and close icon; reset restores defaults and keeps theme/tab');

    const offline = await context.newPage(); observe(offline); await offline.goto(pathToFileURL(example).href);
    await offline.waitForFunction(() => (document.querySelector('.library-arc-flow')?.libraryComponent?.inspect().intro ?? 0) > .3);
    await offline.waitForFunction(() => document.querySelector('.library-arc-flow').libraryComponent.inspect().intro === null,null,{ timeout:8000 });
    await offline.waitForFunction(() => document.querySelector('.library-arc-flow')?.libraryComponent?.inspect().loaded === 12);
    assert.equal(await offline.locator('.library-header,.settings,h2').count(),0);
    await offline.waitForFunction(() => !document.querySelector('.library-arc-flow').libraryComponent.inspect().moving);
    const offState = await offline.locator('.library-arc-flow').evaluate(node => node.libraryComponent.inspect());
    assert.equal(offState.renderer,'webgl'); assert.equal(offState.moving,false);
    await offline.screenshot({ path:path.join(output,'offline.png') });
    await offline.evaluate(() => {
        const first = document.querySelector('.library-arc-flow'), second = first.cloneNode(false);
        second.id = 'second'; second.style.height = '320px'; first.after(second);
    });
    // Reuse the embedded item sources from the delivered script.
    await offline.evaluate(() => {
        const source = [...document.scripts].map(s => s.textContent).find(t => t.includes('const items = '));
        const items = JSON.parse(source.match(/const items = (\[.*?\]);/s)[1]);
        LibraryArcFlow.mount(document.querySelector('#second'),{ curvature:0,autoIntro:false,autoScroll:false },items);
    });
    assert.equal(await offline.evaluate(() => document.querySelector('#second').libraryComponent.inspect().intro),null,'autoIntro false mounts straight to the rail');
    const firstBox = await offline.locator('.library-arc-flow').first().boundingBox();
    await offline.mouse.move(firstBox.x + firstBox.width/2 + 20,firstBox.y + firstBox.height/2); await offline.mouse.down();
    await offline.mouse.move(firstBox.x + firstBox.width/2 - 120,firstBox.y + firstBox.height/2,{ steps:6 }); await offline.mouse.up();
    const pair = await offline.evaluate(() => [...document.querySelectorAll('.library-arc-flow')].map(node => node.libraryComponent.inspect()));
    assert.ok(pair[0].target > pair[0].pitch); assert.ok(near(pair[1].scroll,pair[1].pitch/2),'second instance unaffected');
    assert.equal(await offline.evaluate(() => document.querySelector('#second').libraryComponent.getConfig().curvature),0);
    const cleanup = await offline.evaluate(() => {
        const second = document.querySelector('#second'), old = second.libraryComponent;
        const source = [...document.scripts].map(s => s.textContent).find(t => t.includes('const items = '));
        const items = JSON.parse(source.match(/const items = (\[.*?\]);/s)[1]);
        LibraryArcFlow.mount(second,{ autoIntro:false },items);
        const remountOk = old.inspect().disposed && second.querySelectorAll('canvas').length === 1;
        second.libraryComponent.destroy(); document.querySelector('.library-arc-flow').libraryComponent.destroy();
        return { remountOk,canvases:document.querySelectorAll('.arc-flow-canvas').length };
    });
    assert.equal(cleanup.remountOk,true); assert.equal(cleanup.canvases,0);
    await offline.close(); pass('exported HTML autoplays the intro offline with WebGL; autoIntro off mounts the rail; two independent instances; remount disposes old instance; destroy removes canvases');

    await page.bringToFront(); await page.locator('#preview-tab').click();
    await page.emulateMedia({ reducedMotion:'reduce' }); assert.equal((await state()).reducedMotion,true);
    await page.locator('#play-intro').click(); assert.equal((await state()).intro,null);
    await page.mouse.move(cx + 40,cy); await page.mouse.down(); await page.mouse.move(cx - 100,cy,{ steps:6 }); await page.mouse.up();
    const reduced = await state(); assert.equal(reduced.velocity,0); assert.equal(reduced.scroll,reduced.target);
    await page.mouse.click(cx + initial.pitch/2,cy); assert.ok((await state()).popup !== null);
    assert.equal(await root.locator('.arc-flow-frame').evaluate(node => getComputedStyle(node).transitionDuration.split(',').every(v => parseFloat(v) === 0)),true);
    await page.keyboard.press('Escape'); assert.equal((await state()).popup,null);
    await page.emulateMedia({ reducedMotion:'no-preference' });
    pass('reduced motion skips intro, removes inertia/smoothing and popup transition while keeping direct operation');

    const mobile = await browser.newContext({ viewport:{ width:390,height:844 },isMobile:true,hasTouch:true,reducedMotion:'no-preference' });
    const phone = await mobile.newPage(); observe(phone); await phone.goto(detail); await phone.locator('body[data-library-ready=true]').waitFor();
    const phoneRoot = phone.locator('#arc-flow-gallery');
    const phoneState = () => phoneRoot.evaluate(node => node.libraryComponent.inspect());
    await phone.waitForFunction(() => document.querySelector('#arc-flow-gallery').libraryComponent.inspect().intro === null,null,{ timeout:8000 });
    await phone.locator('#autoScroll').uncheck(); await phoneRoot.scrollIntoViewIfNeeded();
    await phone.waitForFunction(() => !document.querySelector('#arc-flow-gallery').libraryComponent.inspect().moving);
    assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await phone.screenshot({ path:path.join(output,'mobile.png'),fullPage:true });
    const touch = await mobile.newCDPSession(phone), rect = await phoneRoot.boundingBox(), tx = rect.x + rect.width*.55, ty = rect.y + rect.height*.5;
    const touchStart = await phoneState();
    await touch.send('Input.dispatchTouchEvent',{ type:'touchStart',touchPoints:[{ x:tx,y:ty }] });
    for (let i=1;i<=6;i++) await touch.send('Input.dispatchTouchEvent',{ type:'touchMove',touchPoints:[{ x:tx-i*12,y:ty }] });
    assert.equal((await phoneState()).dragging,true);
    await touch.send('Input.dispatchTouchEvent',{ type:'touchEnd',touchPoints:[] });
    assert.equal((await phoneState()).dragging,false);
    await phone.waitForFunction(() => !document.querySelector('#arc-flow-gallery').libraryComponent.inspect().moving);
    assert.ok((await phoneState()).scroll > touchStart.scroll);
    await touch.send('Input.dispatchTouchEvent',{ type:'touchStart',touchPoints:[{ x:tx,y:ty }] });
    await touch.send('Input.dispatchTouchEvent',{ type:'touchMove',touchPoints:[{ x:tx+35,y:ty }] });
    await touch.send('Input.dispatchTouchEvent',{ type:'touchCancel',touchPoints:[] });
    assert.equal((await phoneState()).dragging,false);
    const scrollStart = await phone.evaluate(() => scrollY);
    await touch.send('Input.dispatchTouchEvent',{ type:'touchStart',touchPoints:[{ x:tx,y:ty }] });
    for (let i=1;i<=6;i++) await touch.send('Input.dispatchTouchEvent',{ type:'touchMove',touchPoints:[{ x:tx,y:ty-i*16 }] });
    await touch.send('Input.dispatchTouchEvent',{ type:'touchEnd',touchPoints:[] });
    await phone.waitForTimeout(200); assert.ok(await phone.evaluate(() => scrollY) > scrollStart);
    await mobile.close(); pass('390px mobile: stacked layout, real horizontal touch drag/release/cancel and vertical page scroll');

    staticServer = http.createServer(async (req,res) => {
        const file = path.resolve(__dirname,'../dist',decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/31Library\//,''));
        const dist = path.resolve(__dirname,'../dist');
        if (!file.startsWith(dist + path.sep)) { res.writeHead(403).end(); return; }
        try { const data = await fs.readFile(file); const mime = { '.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.svg':'image/svg+xml' }; res.writeHead(200,{ 'Content-Type':mime[path.extname(file)] || 'application/octet-stream' }).end(data); }
        catch { res.writeHead(404).end(); }
    });
    await new Promise(resolve => staticServer.listen(0,'127.0.0.1',resolve));
    const deployed = await context.newPage(); observe(deployed);
    await deployed.goto('http://127.0.0.1:' + staticServer.address().port + '/31Library/' + relative);
    await deployed.locator('body[data-library-ready=true]').waitFor();
    assert.equal(await deployed.locator('meta[name=library-file-clipboard]').count(),0);
    const downloaded = await readCodeDocument(deployed); assert.equal(downloaded.filename,'arc-flow-gallery-component.md');
    await deployed.close(); pass('static repository subpath downloads a complete Markdown component document');

    if (process.platform === 'win32') {
        native = await chromium.launch({ ...launch,headless:false,args:['--start-minimized','--window-position=-32000,-32000'] });
        const source = await native.newPage(); await source.goto(detail); await source.locator('body[data-library-ready=true]').waitFor();
        const response = source.waitForResponse(r => r.url().endsWith('/__31library/file-clipboard') && r.request().method() === 'POST');
        await source.locator('#copy-code').click(); assert.equal((await response).status(),200);
        const receiver = await native.newPage(); await receiver.setContent('<textarea aria-label="Attachment paste test"></textarea>');
        await receiver.evaluate(() => document.addEventListener('paste',async event => { event.preventDefault(); window.pasted = { text:event.clipboardData.getData('text/plain'),files:await Promise.all([...event.clipboardData.files].map(async f => ({ name:f.name,text:await f.text() }))) }; }));
        await receiver.locator('textarea').focus(); await receiver.keyboard.press('Control+V');
        await receiver.waitForFunction(() => window.pasted?.files.length === 1);
        const pasted = await receiver.evaluate(() => window.pasted);
        assert.equal(pasted.text,''); assert.equal(pasted.files[0].name,'arc-flow-gallery-component.md'); assert.ok(pasted.files[0].text.includes('LibraryArcFlow.mount'));
        await native.close(); native = null; pass('native Windows Ctrl+V receives component Markdown as a file attachment without inline code');
    }
    assert.deepEqual(report.errors,[]); assert.deepEqual(report.badResponses,[]); pass('no page errors or failed resources');
}
main().catch(error => { report.failure = error.stack; console.error(error); process.exitCode = 1; }).finally(async () => {
    await fs.mkdir(output,{ recursive:true }); await fs.writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2));
    await native?.close(); await browser?.close(); if (staticServer) await new Promise(resolve => staticServer.close(resolve));
});
