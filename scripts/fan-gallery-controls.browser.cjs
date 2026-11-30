const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises'), path = require('node:path');
const base = process.env.FAN_GALLERY_BASE || 'http://127.0.0.1:8181/31Library/';
const directory = 'single-web/components/gallery/fan-gallery-studio/';
const out = path.resolve(directory, 'verification');
const report = { checks: [], errors: [], badResponses: [] };
const pass = text => { report.checks.push(text); console.log('PASS:', text); };
let browser;
function unzip(bytes) {
    const files = {}; let offset = 0;
    while (bytes.readUInt32LE(offset) === 0x04034b50) {
        const size=bytes.readUInt32LE(offset+18), nl=bytes.readUInt16LE(offset+26), el=bytes.readUInt16LE(offset+28), start=offset+30+nl+el;
        files[bytes.subarray(offset+30,offset+30+nl).toString()]=bytes.subarray(start,start+size);offset=start+size;
    }
    return files;
}
(async () => {
    await fs.mkdir(out,{recursive:true});
    browser = await chromium.launch({channel:'msedge',headless:true});
    const context = await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce',permissions:['clipboard-read','clipboard-write'],acceptDownloads:true});
    const page = await context.newPage();
    page.on('pageerror',error=>report.errors.push(error.message));page.on('response',response=>{if(response.status()>=400)report.badResponses.push([response.status(),response.url()]);});
    await page.goto(base+directory+'index.html');await page.locator('body[data-library-ready="true"]').waitFor();
    assert.equal(await page.locator('fieldset').count(),4);assert.equal(await page.locator('.fan-number').count(),14);
    for(const key of ['speed','stagger','bounce','hoverSpeed','spacing','curve','tilt','lift','spread','cardWidth','aspectRatio','radius']){
        assert.equal(await page.locator('#'+key).inputValue(),await page.locator('#'+key+'-number').inputValue());
        const bounds=await page.locator('#'+key+'-number').boundingBox();assert.ok(bounds.width>=70,key+': numeric input remains readable after public enhancement');
    }
    pass('four real Vue groups, 14 slider/number pairs with matching initial values and readable numeric fields');
    await page.locator('#trigger').selectOption('manual');await page.locator('#cardWidth-number').fill('300');await page.locator('#cardWidth-number').press('Tab');await page.locator('#count').selectOption('8');await page.locator('#entrance').selectOption('deck');
    const reference=JSON.parse(await fs.readFile(path.join(out,'reference-parameters.json'),'utf8'));
    const names=['speed','stagger','bounce','hoverSpeed','spacing','curve','tilt','lift','spread','viewportStart','cardWidth','aspectRatio','radius'];
    for(const [preset,label] of [['fan','Classic fan'],['tight','Tight stack'],['wide','Wide arc'],['flat','Flat row'],['prints','Square prints'],['springy','Springy']]){
        await page.locator('#preset').selectOption(preset);
        for(let i=0;i<names.length;i++){if(['cardWidth','viewportStart'].includes(names[i]))continue;assert.equal(await page.locator('#'+names[i]).inputValue(),reference.presets[label].ranges[i][1],label+' '+names[i]);}
        assert.equal(await page.locator('#cardWidth').inputValue(),'300');assert.equal(await page.locator('#count').inputValue(),'8');assert.equal(await page.locator('#entrance').inputValue(),'deck');assert.equal(await page.locator('#trigger').inputValue(),'manual');
    }
    pass('all six observed presets match the source, preserve card width/count/entrance/playback and apply to real cards');
    await page.locator('#count').selectOption('3');await page.locator('#tilt-number').fill('37.5');await page.locator('#tilt-number').press('Tab');assert.equal(await page.locator('#tilt').inputValue(),'37.5');assert.equal(await page.locator('#preset').inputValue(),'custom');
    await page.locator('#stagger').fill('0.125');assert.equal(await page.locator('#stagger-number').inputValue(),'0.125');
    await page.locator('#speed-number').fill('0.7');await page.locator('#speed-number').press('ArrowUp');assert.equal(await page.locator('#speed').inputValue(),'0.75');
    await page.locator('#speed-number').fill('0.73');await page.locator('#speed-number').press('ArrowUp');assert.equal(await page.locator('#speed-number').inputValue(),'0.78');assert.equal(await page.locator('#speed-output').textContent(),'0.78');await page.locator('#speed-number').fill('0.75');
    await page.locator('#cardWidth-number').fill('999');assert.equal(await page.locator('#cardWidth-number').getAttribute('aria-invalid'),'true');assert.equal(await page.locator('#cardWidth').inputValue(),'300');await page.locator('#cardWidth-number').press('Tab');assert.equal(await page.locator('#cardWidth').inputValue(),'420');
    await page.locator('#cardWidth-number').fill('');await page.locator('#cardWidth-number').press('Tab');assert.equal(await page.locator('#cardWidth-number').inputValue(),'420');
    await page.locator('#cardWidth-number').fill('220');await page.locator('#cardWidth-number').press('Enter');assert.equal(await page.locator('.fan-gallery-card').first().evaluate(n=>n.style.width),'220px');
    pass('direct numeric editing, native keyboard steps, range synchronization, custom preset state, empty input and bounded values update the actual geometry');
    await page.locator('#trigger').selectOption('scroll');await page.locator('#separateScroll').check();assert.equal(await page.locator('#viewportStartUp-number').inputValue(),'25');
    await page.locator('#viewportStart-number').fill('62.5');await page.locator('#viewportStart-number').press('Tab');await page.locator('#viewportStartUp-number').fill('18.75');await page.locator('#viewportStartUp-number').press('Tab');assert.equal(await page.locator('#viewportStart-number').inputValue(),'62.5');
    const slider=page.locator('#viewportStart');await slider.scrollIntoViewIfNeeded();const box=await slider.boundingBox();await page.mouse.move(box.x+box.width*.4,box.y+20);await page.mouse.down();
    assert.ok(await page.locator('#fan-viewport-guides').isVisible());assert.equal(await page.locator('[data-guide="up"] b').textContent(),'18.75%');
    assert.ok((await page.locator('[data-guide="down"]').getAttribute('class')).includes('is-active'));await page.screenshot({path:path.join(out,'parameters-guides.png')});await page.mouse.up();assert.equal(await page.locator('#fan-viewport-guides').isVisible(),false);
    await page.locator('#separateScroll').uncheck();assert.equal(await page.locator('#viewportStartUp-number').isVisible(),false);await page.locator('#separateScroll').check();assert.equal(Number(await page.locator('#viewportStartUp-number').inputValue()),Number((100-Number(await page.locator('#viewportStart').inputValue())).toFixed(2)));
    await page.locator('#viewportStartUp-number').fill('18.75');await page.locator('#viewportStartUp-number').press('Tab');await page.locator('#once').uncheck();
    await page.locator('#trigger').selectOption('hover');assert.equal(await page.locator('#viewportStart').isVisible(),false);await page.locator('#trigger').selectOption('manual');
    pass('independent up/down percentages, mirrored fallback, held viewport guides, pointer release and trigger-dependent fields');
    for(let count=1;count<=15;count++){await page.locator('#count').selectOption(String(count));assert.equal(await page.locator('.fan-gallery-card').count(),count);assert.equal(await page.locator('.fan-image-row:visible').count(),count);}
    await page.locator('#count').selectOption('6');const previous=await page.locator('.fan-gallery-card img').first().getAttribute('src');
    const replacement='../../../../assets/images/orange-petals-macro.jpg';await page.locator('#image-1').fill(replacement);assert.equal(await page.locator('.fan-gallery-card img').first().getAttribute('src'),previous);await page.locator('#apply-images').click();assert.equal(await page.locator('.fan-gallery-card img').first().getAttribute('src'),replacement);assert.equal(await page.locator('.fan-gallery-card img').first().getAttribute('alt'),'橙色花瓣微距');
    await page.locator('#image-1').fill('http://[');await page.locator('#apply-images').click();assert.equal(await page.locator('#image-1').getAttribute('aria-invalid'),'true');assert.equal(await page.locator('.fan-gallery-card img').first().getAttribute('src'),replacement);
    await page.locator('#image-1').fill('https://example.com/image.jpg');await page.locator('#apply-images').click();assert.ok((await page.locator('#fan-image-status').textContent()).includes('公共'));await page.locator('#image-1').fill(replacement);await page.locator('#apply-images').click();
    pass('every count from 1 to 15, explicit image application, updated alt text and honest rejection of invalid/external paths');
    await page.locator('[data-stage-theme="dark"]').click();await page.locator('#copy-code').click();await page.waitForFunction(()=>document.querySelector('.delivery-status').textContent.includes('已复制组件代码'));
    const copied=await page.evaluate(()=>navigator.clipboard.readText());assert.ok(copied.includes('"viewportStartUp":18.75')&&copied.includes('"stagger":0.125')&&copied.includes('"once":false'));assert.ok(copied.includes('橙色花瓣微距')&&copied.includes('data:image/jpeg;base64,'));
    await page.locator('#copy-prompt').click();await page.waitForFunction(()=>document.querySelector('#copy-prompt').dataset.copyState==='copied');let prompt=await page.evaluate(()=>navigator.clipboard.readText());assert.ok(prompt.includes('6 张')&&prompt.includes('"viewportStartUp": 18.75')&&prompt.includes('orange-petals-macro.jpg'));
    const downloadEvent=page.waitForEvent('download');await page.locator('#download').click();const download=await downloadEvent,files=unzip(await fs.readFile(await download.path()));assert.ok(files['Example.tsx'].toString().includes('"viewportStartUp":18.75'));assert.ok(files['prompt.txt'].toString().includes('6 张'));assert.ok(files['component.html'].toString().includes('橙色花瓣微距'));
    pass('applied images, six-card count, independent entry line, edited timing and dark theme synchronize to real clipboard/prompt/download');
    await page.locator('#image-1').fill('../../../../assets/images/apple-gradient-blur.jpg');await page.locator('#code-tab').click();await page.waitForFunction(()=>document.querySelector('#source-code').textContent.includes('橙色花瓣微距'));assert.ok(!(await page.locator('#source-code').textContent()).includes('id="controls"'));
    await page.locator('#reset').click();assert.equal(await page.locator('#code-panel').isVisible(),true);assert.equal(await page.locator('#preview-panel').getAttribute('data-theme'),'dark');assert.equal(await page.locator('#preset').inputValue(),'fan');assert.equal(await page.locator('#count').inputValue(),'5');assert.equal(await page.locator('#separateScroll').isChecked(),false);assert.equal(await page.locator('#cardWidth-number').inputValue(),'162');
    await page.locator('#preview-tab').click();await page.locator('#count').selectOption('9');await page.locator('#reset-images').click();assert.equal(await page.locator('#count').inputValue(),'5');assert.equal(await page.locator('.fan-gallery-card').count(),5);
    await page.waitForFunction(()=>!document.querySelector('#fan-fit-note').textContent.includes('缩放 0%'));
    pass('unapplied drafts stay out of code; full reset and image reset restore all relevant controls and retain theme/tab');
    await page.locator('[data-stage-theme="light"]').click();await page.locator('#controls').screenshot({path:path.join(out,'parameters-desktop.png')});
    await page.setViewportSize({width:390,height:844});await page.locator('#controls').screenshot({path:path.join(out,'parameters-mobile.png')});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.locator('#spacing-number').fill('1.25');await page.locator('#spacing-number').press('Tab');assert.equal(await page.locator('#spacing').inputValue(),'1.25');pass('desktop and 390px layouts, readable direct inputs, responsive fit notice and no horizontal page overflow');
    assert.deepEqual(report.errors,[]);assert.deepEqual(report.badResponses,[]);pass('no browser errors or HTTP 4xx/5xx');
    await context.close();
})().catch(error=>{report.failure=String(error.stack||error);console.error(error);process.exitCode=1;}).finally(async()=>{await fs.mkdir(out,{recursive:true});await fs.writeFile(path.join(out,'parameters-browser-report.json'),JSON.stringify(report,null,2));await browser?.close();});
