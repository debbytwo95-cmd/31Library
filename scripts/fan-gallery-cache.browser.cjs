const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises'), path = require('node:path');
const base = process.env.FAN_GALLERY_BASE || 'http://127.0.0.1:8181/31Library/';
const relative = 'single-web/components/gallery/fan-gallery-studio/';
const out = path.resolve(relative, 'verification');
const report = { checks: [], errors: [], legacyCacheHits: [] };
const pass = text => { report.checks.push(text); console.log('PASS:', text); };
let browser;
(async () => {
    browser = await chromium.launch({ channel:'msedge', headless:true });
    const context = await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'reduce',permissions:['clipboard-read','clipboard-write']});
    // A cached legacy URL must never be used by a freshly built Vue template.
    await context.route('**/*', async route => {
        const url = new URL(route.request().url());
        if (/\/(?:fan-gallery-studio\/(?:app|controls)\.js|assets\/(?:property-controls|delivery)\.js)$/.test(url.pathname) && !url.searchParams.has('library-build')) {
            report.legacyCacheHits.push(url.href);
            return route.fulfill({status:200,contentType:'application/javascript',body:'throw new Error("stale unversioned cache was loaded");'});
        }
        await route.continue();
    });
    const page = await context.newPage();
    page.on('pageerror', error => report.errors.push(error.message));
    for (const attempt of ['initial navigation','ordinary reload']) {
        if(attempt==='initial navigation')await page.goto(base+relative+'index.html');else await page.reload();
        await page.locator('body[data-library-ready="true"]').waitFor();
        const state=await page.locator('#controls').evaluate(panel=>{
            const ids=[...panel.querySelectorAll('[id]')].map(n=>n.id);
            return { ranges:panel.querySelectorAll('input[type=range]').length, unique:ids.length===new Set(ids).size,
                fallbacks:[...panel.querySelectorAll('label')].filter(n=>n.textContent.trim()==='参数').length,
                revision:document.documentElement.dataset.libraryBuild,
                scripts:[...document.querySelectorAll('script[data-library-build]')].map(n=>n.src) };
        });
        assert.equal(state.ranges,14);assert.equal(state.unique,true);assert.equal(state.fallbacks,0);assert.ok(state.revision);
        for(const script of state.scripts)assert.equal(new URL(script).searchParams.get('library-build'),state.revision);
        pass(attempt+': exactly 14 range controls, unique IDs, no fallback labels and synchronized script revision');
    }
    const requests=[];page.on('request',request=>{if(request.resourceType()==='fetch')requests.push(request.url());});
    await page.locator('#copy-code').click();await page.waitForFunction(()=>document.querySelector('.delivery-status')?.dataset.state==='success');
    const revision=await page.evaluate(()=>document.documentElement.dataset.libraryBuild);
    assert.ok(requests.length>3);for(const request of requests)assert.equal(new URL(request).searchParams.get('library-build'),revision);
    assert.ok((await page.evaluate(()=>navigator.clipboard.readText())).includes('data:image/jpeg;base64,'));
    pass('copied component reads scripts, styles, images and licenses from the same build revision');
    await page.locator('#controls').screenshot({path:path.join(out,'cache-fix-desktop.png')});
    await page.setViewportSize({width:390,height:844});await page.locator('#controls').screenshot({path:path.join(out,'cache-fix-mobile.png')});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    for(const id of ['cardWidth','spacing','speed'])assert.ok((await page.locator('#'+id+'-number').boundingBox()).width>=70);
    assert.deepEqual(report.errors,[]);assert.deepEqual(report.legacyCacheHits,[]);pass('desktop/mobile layouts stay readable and stale unversioned cache is never requested');
    await context.close();
})().catch(error=>{report.failure=String(error.stack||error);console.error(error);process.exitCode=1;}).finally(async()=>{await fs.mkdir(out,{recursive:true});await fs.writeFile(path.join(out,'cache-browser-report.json'),JSON.stringify(report,null,2));await browser?.close();});
