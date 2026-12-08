/* Build and run npm run preview first. Verify real browser input and delivery. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const { pathToFileURL } = require('node:url');
const readCodeDocument = require('./read-code-document.cjs');
const { writeExample } = require('./code-document-example.cjs');
const base = process.argv[2] || 'http://127.0.0.1:8181/31Library/';
const relative = 'single-web/components/gallery/arc-ring-gallery-studio/index.html';
const detail = new URL(relative,base).href, output = path.resolve(__dirname,'../output/arc-ring-gallery');
const report = { checks:[],motion:[],errors:[],badResponses:[] };
const pass = name => { report.checks.push(name); console.log('PASS:',name); };
let browser, native, staticServer;
async function main() {
    await fs.mkdir(output,{ recursive:true });
    const launch = process.platform === 'win32' ? { channel:'msedge' } : {};
    browser = await chromium.launch({ headless:true,...launch });
    const context = await browser.newContext({ viewport:{ width:1440,height:1000 },reducedMotion:'no-preference',permissions:['clipboard-read','clipboard-write'],acceptDownloads:true });
    const observe = page => {
        page.on('pageerror',error => report.errors.push(error.message));
        page.on('response',response => { if (response.status() >= 400) report.badResponses.push(response.url()); });
    };
    const page = await context.newPage(); observe(page);
    const ready = () => page.locator('body[data-library-ready=true]').waitFor();
    const root = page.locator('#arc-ring-gallery');
    const state = () => root.evaluate(node => node.libraryComponent.inspect());
    const settled = () => page.waitForFunction(() => !document.querySelector('#arc-ring-gallery').libraryComponent.inspect().moving);
    const range = async (id,value) => { await page.locator('#'+id).fill(String(value)); await page.locator('#'+id).dispatchEvent('input'); };
    for (const entry of ['index.html','single-web/components/index.html']) {
        await page.goto(new URL(entry,base).href); await ready();
        await page.locator('[data-category=gallery]').click(); await page.locator('#search').fill('Arc Ring');
        await page.locator('[data-filter=drag]').click(); assert.equal(await page.locator('.card').count(),1);
        const card = page.locator('[data-project=arc-ring-gallery-studio]');
        const cover = page.frameLocator('[data-project=arc-ring-gallery-studio] iframe');
        await cover.locator('body[data-library-ready=true]').waitFor();
        await page.locator('#search').hover();
        const coverState = () => cover.locator('#arc-ring-gallery').evaluate(node => node.libraryComponent.inspect());
        assert.equal((await coverState()).moving,false);
        const box = await card.locator('iframe').boundingBox();
        await page.mouse.move(box.x + box.width*.8,box.y + box.height*.5); await page.waitForTimeout(120);
        assert.notEqual((await coverState()).angle,-11.25);
        assert.equal(await card.evaluate(node => getComputedStyle(node).boxShadow),'none');
        await page.locator('#search').hover(); assert.equal((await coverState()).angle,-11.25); assert.equal((await coverState()).moving,false);
        if (entry === 'index.html') await cover.locator('#arc-ring-gallery').click({ position:{ x:150,y:170 } });
        else await card.locator('.card-info').click();
        await page.waitForURL(detail); await ready();
        await page.locator('.breadcrumbs a').first().click(); await ready();
        assert.equal(await page.locator('#search').inputValue(),'Arc Ring');
        await page.reload(); await ready(); assert.equal(await page.locator('.card').count(),1);
        pass(entry + ': category/search/filter, cover real hover/reset, cover/title navigation, return and refresh');
    }
    await page.goto(detail); await ready();
    assert.equal(await root.innerText(),''); assert.equal(await root.locator('img').count(),16);
    assert.equal(await root.locator('img').evaluateAll(images => images.every(image => image.complete && image.naturalWidth > 0)),true);
    const defaults = { cardWidth:224,aspect:147,ringRadius:680,corner:6,arcTop:59,sensitivity:12,friction:90,hoverTravel:7,autoplay:true,speed:4 };
    assert.deepEqual(await root.evaluate(node => node.libraryComponent.getConfig()),defaults);
    for (const [key,value] of Object.entries(defaults)) if (key !== 'autoplay') assert.equal(await page.locator('#'+key).inputValue(),String(value));
    const initial = await state(); await page.waitForTimeout(250); const flowing = await state();
    assert.equal(flowing.autoplay,true); assert.ok(flowing.angle < initial.angle);
    await range('speed',12); const faster = await state(); await page.waitForTimeout(300); assert.ok(faster.position - (await state()).position > 2);
    await range('speed',4); await page.locator('#autoplay').uncheck(); await settled();
    const paused = await state(); await page.waitForTimeout(120); assert.equal((await state()).angle,paused.angle);
    pass('screenshot defaults in controls and runtime; default autoplay, adjustable angular speed and pause');
    await page.screenshot({ path:path.join(output,'desktop.png') });
    const box = await root.boundingBox(), x = box.x + box.width*.6, y = box.y + box.height*.5;
    await page.mouse.move(x,y); await settled(); await page.mouse.down();
    await page.mouse.move(x-120,y,{ steps:12 });
    const during = await state(); assert.equal(during.dragging,true); assert.notEqual(during.angle,initial.angle);
    await page.mouse.up(); const release = await state(); assert.equal(release.dragging,false);
    assert.ok(Math.abs(release.velocity) > .01,'quick release preserves drag velocity');
    await page.waitForTimeout(80); const middle = await state();
    assert.notEqual(middle.angle,release.angle);
    assert.ok(middle.position < release.position,'inertia advances the target after release');
    await page.locator('#preview-panel').screenshot({ path:path.join(output,'dragging.png') });
    await page.locator('#preview-tab').hover(); await settled(); const end = await state();
    await page.waitForTimeout(150); assert.equal((await state()).angle,end.angle);
    report.motion.push({ initial,during,release,middle,end });
    await root.focus(); const keyStart = await state(); await page.keyboard.press('ArrowRight');
    assert.equal((await state()).moving,true); await settled(); assert.ok((await state()).angle < keyStart.angle-20);
    await page.keyboard.press('Home'); await settled(); assert.equal((await state()).angle,-11.25);
    await page.mouse.move(x,y); await page.mouse.wheel(0,120); await settled(); assert.notEqual((await state()).angle,-11.25);
    await root.focus(); await page.keyboard.press('Escape'); assert.equal((await state()).moving,false);
    await page.mouse.down(); await page.mouse.move(x+80,y,{ steps:8 }); assert.equal((await state()).dragging,true);
    await page.locator('#code-tab').click(); assert.equal((await state()).dragging,false); assert.equal((await state()).moving,false);
    await page.mouse.up(); await page.locator('#preview-tab').click();
    await page.locator('#autoplay').check(); await page.mouse.move(x,y); await page.mouse.down(); await page.mouse.move(x-60,y,{ steps:6 });
    assert.equal((await state()).autoplay,false); await page.mouse.up();
    await page.waitForFunction(() => Math.abs(document.querySelector('#arc-ring-gallery').libraryComponent.inspect().velocity) < .003);
    const resumed = await state(); await page.waitForTimeout(180); assert.ok((await state()).angle < resumed.angle);
    await page.locator('#code-tab').click(); assert.equal((await state()).moving,false);
    await page.locator('#preview-tab').click(); await page.waitForTimeout(80); assert.equal((await state()).autoplay,true);
    pass('pure images; real hover/drag/inertia, wheel, keyboard/Home/Escape; autoplay pauses during drag/code and resumes after inertia/preview');

    await range('cardWidth',350); await range('ringRadius',1050); await range('corner',22); await range('sensitivity',23); await range('speed',9);
    await page.locator('[data-stage-theme=dark]').click();
    await page.locator('#copy-prompt').click(); await page.waitForFunction(() => document.querySelector('#copy-prompt').dataset.copyState === 'copied');
    const prompt = await page.evaluate(() => navigator.clipboard.readText());
    assert.ok(prompt.includes('"cardWidth":350') && prompt.includes('"ringRadius":1050') && prompt.includes('无标题') && prompt.includes('dark'));
    await page.locator('#code-tab').click(); await page.waitForFunction(() => document.querySelector('#source-code').textContent.includes('"cardWidth":350'));
    const document = await readCodeDocument(page); await fs.writeFile(path.join(output,document.filename),document.markdown);
    assert.ok(document.code.includes('data:image/jpeg;base64,') && document.code.includes('"sensitivity":23') && document.code.includes('data-appearance="dark"') && document.code.includes('"autoplay":true') && document.code.includes('"speed":9'));
    const example = path.join(output,'arc-ring-gallery.html'); await writeExample(example,document.code);
    await page.locator('#reset').click(); assert.equal(await page.locator('#code-panel').isVisible(),true);
    assert.equal(await page.locator('#preview-panel').getAttribute('data-theme'),'dark');
    assert.equal((await state()).angle,-11.25); assert.equal(await page.locator('#cardWidth').inputValue(),'224'); assert.equal(await page.locator('#autoplay').isChecked(),false);
    pass('actual copied prompt and code document contain edited parameters/theme and embedded images; reset keeps theme/tab');

    const offline = await context.newPage(); observe(offline); await offline.goto(pathToFileURL(example).href);
    await offline.waitForFunction(() => document.querySelector('.library-arc-ring')?.libraryComponent);
    assert.equal(await offline.locator('.library-header,.settings,h2').count(),0);
    assert.equal(await offline.locator('img').evaluateAll(images => images.every(image => image.complete && image.naturalWidth)),true);
    const offlineAngle = await offline.locator('.library-arc-ring').evaluate(node => node.libraryComponent.inspect().angle);
    await offline.waitForTimeout(180); assert.ok(await offline.locator('.library-arc-ring').evaluate(node => node.libraryComponent.inspect().angle) < offlineAngle);
    await offline.evaluate(() => {
        const first = document.querySelector('.library-arc-ring'), second = first.cloneNode(false);
        first.libraryComponent.update({ autoplay:false }); first.libraryComponent.reset();
        first.style.height = second.style.height = '300px'; second.id = 'second'; first.after(second);
        const items = [...first.querySelectorAll('img')].slice(0,8).map(image => ({ src:image.src,alt:image.alt }));
        LibraryArcRing.mount(second,first.libraryComponent.getConfig(),items);
    });
    const first = offline.locator('.library-arc-ring').first(); await first.focus(); await offline.keyboard.press('ArrowRight');
    await offline.waitForFunction(() => !document.querySelector('.library-arc-ring').libraryComponent.inspect().moving);
    assert.equal(await offline.locator('#second').evaluate(node => node.libraryComponent.inspect().angle),-11.25);
    await offline.evaluate(() => {
        const second = document.querySelector('#second'), old = second.libraryComponent;
        const items = [...second.querySelectorAll('img')].slice(0,8).map(image => ({ src:image.src,alt:image.alt }));
        LibraryArcRing.mount(second,{},items); if (second.children.length !== 1 || !old.inspect().disposed) throw Error('remount did not destroy old instance');
        old.update({ cardWidth:200 }); second.libraryComponent.destroy(); document.querySelector('.library-arc-ring').libraryComponent.destroy();
    });
    assert.equal(await offline.locator('.arc-ring-wheel').count(),0);
    await offline.close(); pass('exported HTML runs offline; two independent instances in existing page; remount and destroy clean DOM/events/frames');

    await page.bringToFront(); await page.locator('#preview-tab').click();
    await page.locator('#autoplay').check(); await page.emulateMedia({ reducedMotion:'reduce' }); assert.equal((await state()).reducedMotion,true);
    assert.equal((await state()).autoplay,false); assert.equal((await state()).moving,false);
    await root.focus(); const reduced = await state(); await page.keyboard.press('ArrowLeft');
    assert.equal((await state()).angle,reduced.angle+22.5); assert.equal((await state()).moving,false);
    await page.emulateMedia({ reducedMotion:'no-preference' });
    await page.locator('#preview-tab').focus(); await page.waitForTimeout(80); assert.equal((await state()).autoplay,true);
    pass('reduced motion stops autoplay/inertia, keeps immediate keyboard operation; normal motion resumes');

    const mobile = await browser.newContext({ viewport:{ width:390,height:844 },isMobile:true,hasTouch:true,reducedMotion:'no-preference' });
    const phone = await mobile.newPage(); observe(phone); await phone.goto(detail); await phone.locator('body[data-library-ready=true]').waitFor();
    const phoneRoot = phone.locator('#arc-ring-gallery'); await phoneRoot.scrollIntoViewIfNeeded();
    const phoneState = () => phoneRoot.evaluate(node => node.libraryComponent.inspect());
    await phone.waitForFunction(() => document.querySelector('#arc-ring-gallery').libraryComponent.inspect().autoplay);
    assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await phone.screenshot({ path:path.join(output,'mobile.png'),fullPage:true });
    const touch = await mobile.newCDPSession(phone), rect = await phoneRoot.boundingBox(), tx = rect.x + rect.width*.6, ty = rect.y + rect.height*.5;
    const touchStart = await phoneState();
    await touch.send('Input.dispatchTouchEvent',{ type:'touchStart',touchPoints:[{ x:tx,y:ty }] });
    for (let i=1;i<=6;i++) await touch.send('Input.dispatchTouchEvent',{ type:'touchMove',touchPoints:[{ x:tx-i*12,y:ty }] });
    assert.equal((await phoneState()).dragging,true);
    await touch.send('Input.dispatchTouchEvent',{ type:'touchEnd',touchPoints:[] });
    assert.equal((await phoneState()).dragging,false);
    await phone.waitForFunction(() => Math.abs(document.querySelector('#arc-ring-gallery').libraryComponent.inspect().velocity) < .003);
    assert.equal((await phoneState()).autoplay,true);
    assert.notEqual((await phoneState()).angle,touchStart.angle);
    await touch.send('Input.dispatchTouchEvent',{ type:'touchStart',touchPoints:[{ x:tx,y:ty }] });
    await touch.send('Input.dispatchTouchEvent',{ type:'touchMove',touchPoints:[{ x:tx+35,y:ty }] });
    await touch.send('Input.dispatchTouchEvent',{ type:'touchCancel',touchPoints:[] });
    assert.equal((await phoneState()).dragging,false); assert.equal((await phoneState()).moving,false);
    const scrollStart = await phone.evaluate(() => scrollY);
    await touch.send('Input.dispatchTouchEvent',{ type:'touchStart',touchPoints:[{ x:tx,y:ty }] });
    for (let i=1;i<=6;i++) await touch.send('Input.dispatchTouchEvent',{ type:'touchMove',touchPoints:[{ x:tx,y:ty-i*16 }] });
    await touch.send('Input.dispatchTouchEvent',{ type:'touchEnd',touchPoints:[] });
    await phone.waitForTimeout(200); assert.ok(await phone.evaluate(() => scrollY) > scrollStart);
    await mobile.close(); pass('390px mobile: stacked layout, actual horizontal touch drag/release/cancel and vertical page scroll');

    // A static deployment must download a Markdown document and leave the clipboard alone.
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
    const downloaded = await readCodeDocument(deployed); assert.equal(downloaded.filename,'arc-ring-gallery-component.md');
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
        assert.equal(pasted.text,''); assert.equal(pasted.files[0].name,'arc-ring-gallery-component.md'); assert.ok(pasted.files[0].text.includes('LibraryArcRing.mount'));
        await native.close(); native = null; pass('native Windows Ctrl+V receives component Markdown as a file attachment without inline code');
    }
    assert.deepEqual(report.errors,[]); assert.deepEqual(report.badResponses,[]); pass('no page errors or failed resources');
}
main().catch(error => { report.failure = error.stack; console.error(error); process.exitCode = 1; }).finally(async () => {
    await fs.mkdir(output,{ recursive:true }); await fs.writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2));
    await native?.close(); await browser?.close(); if (staticServer) await new Promise(resolve => staticServer.close(resolve));
});
