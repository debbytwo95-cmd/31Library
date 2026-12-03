/* Run after npm run build and npm run preview. Uses real input and the actual delivered component. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const base = process.argv[2] || 'http://127.0.0.1:8181/31Library/';
const detail = new URL('single-web/components/text/fade-left-to-right-studio/index.html',base).href;
const output = path.resolve(__dirname,'../output/fade-left-to-right');
const report = { checks:[], errors:[], badResponses:[] };
const pass = name => { report.checks.push(name);console.log('PASS:',name); };
let browser;
async function main() {
    await fs.mkdir(output,{ recursive:true });
    browser = await chromium.launch({ headless:true, ...(process.platform === 'win32' ? { channel:'msedge' } : {}) });
    const context = await browser.newContext({ viewport:{ width:1440,height:1000 }, permissions:['clipboard-read','clipboard-write'], acceptDownloads:true });
    const page = await context.newPage();
    const observe = target => {
        target.on('pageerror',error => report.errors.push(error.message));
        target.on('response',response => { if (response.status() >= 400) report.badResponses.push(response.url()); });
    };
    observe(page);
    const ready = () => page.locator('body[data-library-ready="true"]').waitFor();
    const root = page.locator('#fade-left-to-right'), button = root.locator('button');
    const range = (id,value) => page.locator('#' + id).evaluate((node,value) => {
        node.value = String(value);node.dispatchEvent(new Event('input',{ bubbles:true }));
    },value);
    async function state(value) { await page.waitForFunction(value => document.getElementById('fade-left-to-right').dataset.revealing === value,value); }

    for (const entry of ['index.html','single-web/components/index.html']) {
        await page.goto(new URL(entry,base).href);await ready();
        await page.locator('[data-category="text"]').click();await page.locator('#search').fill('Fade In Left to Right');
        await page.locator('[data-filter="hover"]').click();
        assert.equal(await page.locator('.card').count(),1);
        const card = page.locator('[data-project="fade-left-to-right-studio"]');
        const cover = page.frameLocator('[data-project="fade-left-to-right-studio"] iframe');
        await cover.locator('body[data-library-ready="true"]').waitFor();
        assert.equal(await cover.locator('#fade-left-to-right').getAttribute('data-revealing'),'false');
        assert.equal(await cover.locator('.stage-top').isVisible(),false);
        await cover.locator('.stage').hover({ position:{ x:10,y:10 } });
        await cover.locator('#fade-left-to-right[data-revealing="true"]').waitFor();
        await page.locator('#search').hover();
        await cover.locator('#fade-left-to-right[data-revealing="false"]').waitFor();
        if (entry === 'index.html') await cover.locator('button.library-fade-left-to-right-trigger').click();
        else await card.locator('.card-info').click();
        await page.waitForURL(detail);await ready();
        await page.locator('.breadcrumbs a').first().click();await ready();
        assert.equal(await page.locator('#search').inputValue(),'Fade In Left to Right');
        assert.equal(await page.locator('.card').count(),1);await page.reload();await ready();
        pass(entry + ': category/search/filter, real cover hover/leave, cover/title navigation, return and refresh');
    }
    await page.goto(detail);await ready();await page.waitForTimeout(1100);await state('false');
    await range('duration',2);await button.hover();await state('true');
    await page.waitForTimeout(200);
    const mask1 = await root.locator('span').evaluate(node => getComputedStyle(node).maskImage);
    await page.waitForTimeout(250);
    const mask2 = await root.locator('span').evaluate(node => getComputedStyle(node).maskImage);
    assert.notEqual(mask1,'none');assert.notEqual(mask1,mask2,'soft edge visibly progresses');
    await page.locator('#preview-tab').hover();await state('false');
    await button.focus();await page.keyboard.press('Enter');await state('true');
    await page.keyboard.press('Space');await state('true');
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));await state('false');
    await button.click();await state('true');
    await page.evaluate(() => document.getElementById('fade-left-to-right').dispatchEvent(new Event('pointercancel')));await state('false');
    await range('duration',.9);await button.click();await state('true');await state('false');
    await page.waitForTimeout(1100);await state('false');
    pass('idle on load and after completion; moving mask, hover/leave, click, keyboard replay, cancel and blur');

    const editedText = '柔边揭示 <tag> & "literal"';
    await page.locator('#text').fill(editedText);await range('fontSize',36);await range('duration',1.7);await range('softness',55);
    await page.locator('[data-stage-theme="dark"]').click();await state('false');
    await page.locator('#code-tab').click();
    await page.waitForFunction(() => document.getElementById('source-code').textContent.includes('1.7'));
    await page.locator('#copy-code').click();await page.waitForFunction(() => document.querySelector('.delivery-status')?.dataset.state === 'success');
    const snippet = await page.evaluate(() => navigator.clipboard.readText());
    for (const value of ['1.7','"softness":55','"fontSize":36','data-appearance="dark"','Inter font license','data:font/ttf;base64,','柔边揭示 <tag>']) assert.ok(snippet.includes(value),value);
    assert.ok(!snippet.includes('class="library-header"'));
    await page.locator('#copy-prompt').click();await page.waitForFunction(() => document.getElementById('copy-prompt').dataset.copyState === 'copied');
    const prompt = await page.evaluate(() => navigator.clipboard.readText());
    for (const value of ['1.7 s','55%','36 px','dark','无自动演示','柔边揭示 <tag>']) assert.ok(prompt.includes(value),value);
    const downloading = page.waitForEvent('download');await page.locator('#download').click();
    const download = await downloading;assert.equal(await download.failure(),null);
    const offlinePath = path.join(output,download.suggestedFilename());await download.saveAs(offlinePath);
    await fs.writeFile(path.join(output,'component.html'),snippet);
    await page.locator('#reset').click();assert.equal(await page.locator('#code-panel').isVisible(),true);
    assert.equal(await page.locator('#preview-panel').getAttribute('data-theme'),'dark');
    assert.equal(await page.locator('#duration').inputValue(),'0.9');assert.equal(await page.locator('#softness').inputValue(),'30');
    await page.locator('#preview-tab').click();await state('false');
    pass('edited text/font/duration/softness/theme match code, clipboard, prompt and download; reset preserves theme/tab');

    await page.locator('[data-stage-theme="light"]').click();await page.locator('#preview-tab').focus();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#fade-left-to-right button')).color === 'rgb(63, 63, 70)');
    await page.evaluate(() => document.fonts.ready);await page.evaluate(() => scrollTo(0,0));
    await page.screenshot({ path:path.join(output,'desktop.png'),fullPage:true });
    await page.setViewportSize({ width:390,height:844 });
    await page.locator('#text').fill('这是一段用于检查窄屏自然换行与柔边遮罩的长文字'.repeat(3));await range('fontSize',72);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),'no horizontal overflow');
    const bounds = await root.boundingBox();assert.ok(bounds.width <= 350);
    await page.locator('#reset').click();await page.locator('#preview-tab').focus();
    await page.evaluate(() => scrollTo(0,0));await page.screenshot({ path:path.join(output,'mobile.png'),fullPage:true });
    await page.reload();await ready();await state('false');
    pass('1440px / 390px layouts, long literal text, large font, natural wrapping and deep-link refresh');

    const embedded = await context.newPage();observe(embedded);
    const duplicate = snippet.replace(/(<div class="library-fade-left-to-right"[\s\S]*?<\/div>)/,'$1$1');
    await embedded.setContent('<!doctype html><html><body><button id="existing">Existing control</button><main>' + duplicate + '</main></body></html>');
    const instances = embedded.locator('.library-fade-left-to-right');assert.equal(await instances.count(),2);
    await embedded.waitForTimeout(200);assert.equal(await instances.nth(0).getAttribute('data-revealing'),'false');
    assert.equal(await instances.nth(0).locator('span').textContent(),editedText);
    assert.equal(await instances.nth(0).locator('tag').count(),0);
    await instances.nth(0).locator('button').click();
    assert.equal(await instances.nth(0).getAttribute('data-revealing'),'true');assert.equal(await instances.nth(1).getAttribute('data-revealing'),'false');
    await embedded.locator('#existing').hover();
    await instances.nth(1).locator('button').click();
    assert.equal(await instances.nth(1).getAttribute('data-revealing'),'true');
    await embedded.evaluate(() => document.querySelector('.library-fade-left-to-right').libraryComponent.destroy());
    await instances.nth(0).locator('button').click();assert.equal(await instances.nth(0).getAttribute('data-revealing'),'false');
    assert.notEqual(await embedded.locator('#existing').evaluate(node => getComputedStyle(node).fontSize),'36px');
    await embedded.evaluate(() => document.querySelectorAll('.library-fade-left-to-right')[1].libraryComponent.destroy());
    await embedded.close();
    pass('clipboard component embedded twice: independent input, safe literal text, style isolation and destroy cleanup');

    const offline = await context.newPage();observe(offline);await offline.route('http**/*',route => route.abort());
    await offline.goto(pathToFileURL(offlinePath).href);
    assert.equal(await offline.locator('.library-fade-left-to-right').getAttribute('data-revealing'),'false');
    await offline.locator('button').click();assert.equal(await offline.locator('.library-fade-left-to-right').getAttribute('data-revealing'),'true');
    await offline.close();pass('downloaded single-file HTML operates offline with embedded font and license');

    const touchContext = await browser.newContext({ viewport:{ width:390,height:844 },hasTouch:true,isMobile:true });
    const touch = await touchContext.newPage();observe(touch);await touch.goto(detail);await touch.locator('body[data-library-ready="true"]').waitFor();
    await touch.locator('#fade-left-to-right button').tap();
    await touch.locator('#fade-left-to-right[data-revealing="true"]').waitFor();
    await touch.emulateMedia({ reducedMotion:'reduce' });
    await touch.locator('#fade-left-to-right[data-revealing="false"]').waitFor();
    await touch.locator('#fade-left-to-right button').tap();
    assert.equal(await touch.locator('#fade-left-to-right').getAttribute('data-revealing'),'false');
    assert.equal(await touch.locator('.library-fade-left-to-right-text').evaluate(node => getComputedStyle(node).maskImage),'none');
    await touchContext.close();pass('touch tap plays; changing to reduced motion cancels and keeps text complete');
    assert.deepEqual(report.errors,[]);assert.deepEqual(report.badResponses,[]);
}
main().catch(error => { report.failure = error.stack;console.error(error);process.exitCode = 1; }).finally(async () => {
    await fs.mkdir(output,{ recursive:true });await fs.writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2));await browser?.close();
});
