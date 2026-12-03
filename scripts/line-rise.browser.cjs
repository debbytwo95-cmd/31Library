/* Build and start npm run preview first. Exercises real input and delivered code. */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const base = process.argv[2] || 'http://127.0.0.1:8181/31Library/';
const detail = new URL('single-web/components/text/line-rise-studio/index.html',base).href;
const output = path.resolve(__dirname,'../output/line-rise');
const report = { checks:[], errors:[], badResponses:[] };
const pass = name => { report.checks.push(name);console.log('PASS:',name); };
let browser;
async function main() {
    await fs.mkdir(output,{ recursive:true });
    const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
    const installedEdge = process.platform === 'win32' && await fs.access(edge).then(() => true).catch(() => false);
    browser = await chromium.launch({ headless:true, ...(installedEdge ? { executablePath:edge } : {}) });
    const context = await browser.newContext({ viewport:{ width:1440,height:1000 }, permissions:['clipboard-read','clipboard-write'], acceptDownloads:true });
    const page = await context.newPage();
    const observe = target => {
        target.on('pageerror',error => report.errors.push(error.message));
        target.on('response',response => { if (response.status() >= 400) report.badResponses.push(response.url()); });
    };
    observe(page);
    const ready = () => page.locator('body[data-library-ready="true"]').waitFor();
    const root = page.locator('#line-rise'), button = root.locator('button');
    const range = (id,value) => page.locator('#' + id).evaluate((node,value) => {
        node.value = String(value);node.dispatchEvent(new Event('input',{ bubbles:true }));
    },value);
    const state = value => page.waitForFunction(value => document.getElementById('line-rise').dataset.rising === value,value);
    for (const entry of ['index.html','single-web/components/index.html']) {
        await page.goto(new URL(entry,base).href);await ready();
        await page.locator('[data-category="text"]').click();await page.locator('#search').fill('Line-by-line Rise');
        await page.locator('[data-filter="hover"]').click();assert.equal(await page.locator('.card').count(),1);
        const card = page.locator('[data-project="line-rise-studio"]');
        const cover = page.frameLocator('[data-project="line-rise-studio"] iframe');
        await cover.locator('body[data-library-ready="true"]').waitFor();
        assert.equal(await cover.locator('#line-rise').getAttribute('data-rising'),'false');
        assert.equal(await cover.locator('.stage-top').isVisible(),false);
        await cover.locator('.stage').hover({ position:{ x:10,y:10 } });
        await cover.locator('#line-rise[data-rising="true"]').waitFor();
        await page.locator('#search').hover();await cover.locator('#line-rise[data-rising="false"]').waitFor();
        if (entry === 'index.html') await cover.locator('.library-line-rise-trigger').click();
        else await card.locator('.card-info').click();
        await page.waitForURL(detail);await ready();
        await page.locator('.breadcrumbs a').first().click();await ready();
        assert.equal(await page.locator('#search').inputValue(),'Line-by-line Rise');
        assert.equal(await page.locator('.card').count(),1);await page.reload();await ready();
        pass(entry + ': category/search/filter, real cover hover/leave, cover/title links, return and refresh');
    }
    await page.goto(detail);await ready();await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(800);await state('false');
    await root.evaluate(node => {
        node.dispatchEvent(new PointerEvent('pointerenter',{ pointerType:'mouse' }));
        node.querySelector('button').click();
    });
    await state('false');
    assert.ok(Number(await root.getAttribute('data-lines')) >= 2);
    assert.equal(await root.locator('.library-line-rise-content').textContent(),'Good interfaces reveal themselves one line at a time.');
    await range('duration',1.2);await range('stagger',.25);await button.hover();await state('true');
    const motion = await root.locator('.library-line-rise-line').evaluateAll(nodes => nodes.map(node => ({
        transform:getComputedStyle(node).transform,delay:node.getAnimations()[0]?.effect.getTiming().delay,
        clipping:getComputedStyle(node.parentElement).overflow
    })));
    assert.ok(motion.length >= 2);assert.equal(motion[0].delay,0);assert.equal(motion[1].delay,250);
    assert.equal(motion[1].clipping,'hidden');assert.notEqual(motion[1].transform,'none');
    await page.waitForTimeout(200);
    const transform = await root.locator('.library-line-rise-line').first().evaluate(node => getComputedStyle(node).transform);
    assert.notEqual(transform,motion[0].transform,'line rises over time');
    await page.locator('#preview-tab').hover();await state('false');
    await button.focus();await page.keyboard.press('Enter');await state('true');
    await page.keyboard.press('Space');await state('true');
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));await state('false');
    await button.click();await state('true');
    await page.evaluate(() => document.getElementById('line-rise').dispatchEvent(new Event('pointercancel')));await state('false');
    await range('duration',.45);await range('stagger',.08);await button.click();await state('true');await state('false');
    assert.equal(await root.evaluate(node => node.getAnimations({ subtree:true }).length),0);
    await page.waitForTimeout(800);await state('false');
    pass('resting initial state, real rising transforms, clipping/stagger, keyboard replay, cancel, blur and settled cleanup');

    const editedText = '逐行升起 e\u0301 👩🏽‍💻 <tag> & "literal"，每一行依次抵达。';
    await page.locator('#text').fill(editedText);await range('fontSize',36);await range('width',9);await range('duration',1.1);await range('stagger',.17);
    await page.locator('[data-stage-theme="dark"]').click();await state('false');
    assert.equal(await root.locator('.library-line-rise-content').textContent(),editedText);
    assert.equal(await root.locator('tag').count(),0);
    await page.locator('#code-tab').click();await page.waitForFunction(() => document.getElementById('source-code').textContent.includes('"stagger":0.17'));
    await page.locator('#copy-code').click();await page.waitForFunction(() => document.querySelector('.delivery-status')?.dataset.state === 'success');
    const snippet = await page.evaluate(() => navigator.clipboard.readText());
    for (const value of ['"duration":1.1','"stagger":0.17','"width":9','"fontSize":36','data-appearance="dark"','Inter font license','data:font/ttf;base64,',editedText.replaceAll('"','\\"')]) assert.ok(snippet.includes(value),value);
    assert.ok(!snippet.includes('class="library-header"'));
    await page.locator('#copy-prompt').click();await page.waitForFunction(() => document.getElementById('copy-prompt').dataset.copyState === 'copied');
    const prompt = await page.evaluate(() => navigator.clipboard.readText());
    for (const value of ['1.1 s','0.17 s','36 px','9 em','dark','无自动演示']) assert.ok(prompt.includes(value),value);
    const downloading = page.waitForEvent('download');await page.locator('#download').click();
    const download = await downloading;assert.equal(await download.failure(),null);
    const offlinePath = path.join(output,download.suggestedFilename());await download.saveAs(offlinePath);
    await fs.writeFile(path.join(output,'component.html'),snippet);
    await page.locator('#reset').click();assert.equal(await page.locator('#code-panel').isVisible(),true);
    assert.equal(await page.locator('#preview-panel').getAttribute('data-theme'),'dark');
    for (const [id,value] of [['fontSize','32'],['width','13'],['duration','0.45'],['stagger','0.08']]) assert.equal(await page.locator('#'+id).inputValue(),value);
    await page.locator('#preview-tab').click();await state('false');
    pass('literal mixed-language text, edited font/width/duration/stagger/theme in code, clipboard, prompt and download; reset retains theme/tab');

    await page.locator('[data-stage-theme="light"]').click();await page.locator('#preview-tab').focus();
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#line-rise button')).color === 'rgb(63, 63, 70)');
    await page.evaluate(() => scrollTo({ top:0,behavior:'instant' }));await page.screenshot({ path:path.join(output,'desktop.png'),fullPage:true });
    const originalLines = Number(await root.getAttribute('data-lines'));
    await page.setViewportSize({ width:390,height:844 });
    await page.waitForTimeout(150);assert.ok(Number(await root.getAttribute('data-lines')) >= originalLines);
    const longText = '中英文 Mixed 👩🏽‍💻 e\u0301，长段落自然换行。'.repeat(6);
    await page.locator('#text').fill(longText);await range('fontSize',72);await range('width',24);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),'no horizontal overflow');
    assert.equal(await root.locator('.library-line-rise-content').textContent(),longText);
    assert.ok((await root.boundingBox()).width <= 350);
    const textBounds = await button.boundingBox(), stageBounds = await page.locator('#preview-panel').boundingBox();
    assert.ok(textBounds.y >= stageBounds.y + 64 && textBounds.y + textBounds.height <= stageBounds.y + stageBounds.height - 24,'long text expands the stage without vertical clipping');
    await page.locator('#reset').click();await page.locator('#preview-tab').focus();await page.evaluate(() => scrollTo({ top:0,behavior:'instant' }));
    await page.screenshot({ path:path.join(output,'mobile.png'),fullPage:true });await page.reload();await ready();await state('false');
    pass('1440px / 390px layout, reflow, large font and long mixed-language text without clipping or horizontal overflow');

    const embedded = await context.newPage();observe(embedded);
    const duplicate = snippet.replace(/(<div class="library-line-rise"[\s\S]*?<\/div>)/,'$1$1');
    await embedded.setContent('<!doctype html><html><body><button id="existing">Existing control</button><main>' + duplicate + '</main></body></html>');
    await embedded.evaluate(() => document.fonts.ready);
    const instances = embedded.locator('.library-line-rise');assert.equal(await instances.count(),2);
    assert.equal(await instances.nth(0).getAttribute('data-rising'),'false');
    assert.equal(await instances.nth(0).locator('.library-line-rise-content').textContent(),editedText);
    await instances.nth(0).locator('button').click();
    assert.equal(await instances.nth(0).getAttribute('data-rising'),'true');assert.equal(await instances.nth(1).getAttribute('data-rising'),'false');
    await embedded.locator('#existing').hover();await instances.nth(1).locator('button').click();
    assert.equal(await instances.nth(1).getAttribute('data-rising'),'true');
    await embedded.evaluate(() => document.querySelector('.library-line-rise').libraryComponent.destroy());
    await instances.nth(0).locator('button').click();assert.equal(await instances.nth(0).getAttribute('data-rising'),'false');
    assert.equal(await instances.nth(0).locator('.library-line-rise-measure').count(),0);
    assert.equal(await instances.nth(0).evaluate(node => node.getAnimations({ subtree:true }).length),0);
    assert.notEqual(await embedded.locator('#existing').evaluate(node => getComputedStyle(node).fontSize),'36px');
    await embedded.evaluate(() => {
        const root = document.querySelectorAll('.library-line-rise')[1], previous = root.libraryComponent;
        LibraryLineRise.mount(root,{ text:'First\n\nSecond 👩🏽‍💻' });previous.play();
        if(root.dataset.rising !== 'false') throw Error('Old instance still plays');
    });
    assert.equal(await instances.nth(1).getAttribute('data-lines'),'3');
    assert.deepEqual(await instances.nth(1).locator('.library-line-rise-line').allTextContents(),['First','','Second 👩🏽‍💻']);
    await embedded.evaluate(() => document.querySelectorAll('.library-line-rise')[1].libraryComponent.destroy());await embedded.close();
    pass('delivered component embedded twice: independent input, style isolation, remount, explicit blank lines, graphemes and destroy cleanup');

    const offline = await context.newPage();observe(offline);await offline.route('http**/*',route => route.abort());
    await offline.goto(pathToFileURL(offlinePath).href);await offline.evaluate(() => document.fonts.ready);
    assert.equal(await offline.locator('.library-line-rise').getAttribute('data-rising'),'false');
    await offline.locator('button').click();assert.equal(await offline.locator('.library-line-rise').getAttribute('data-rising'),'true');
    await offline.close();pass('downloaded single-file HTML operates offline with embedded font and license');

    const touchContext = await browser.newContext({ viewport:{ width:390,height:844 },hasTouch:true,isMobile:true });
    const touch = await touchContext.newPage();observe(touch);await touch.goto(detail);await touch.locator('body[data-library-ready="true"]').waitFor();
    await touch.evaluate(() => document.fonts.ready);await touch.locator('#line-rise button').tap();
    await touch.locator('#line-rise[data-rising="true"]').waitFor();await touch.emulateMedia({ reducedMotion:'reduce' });
    await touch.locator('#line-rise[data-rising="false"]').waitFor();await touch.locator('#line-rise button').tap();
    assert.equal(await touch.locator('#line-rise').getAttribute('data-rising'),'false');
    assert.equal(await touch.locator('#line-rise').evaluate(node => node.getAnimations({ subtree:true }).length),0);
    await touchContext.close();pass('touch tap plays; reduced motion cancels and keeps text complete');
    assert.deepEqual(report.errors,[]);assert.deepEqual(report.badResponses,[]);
}
main().catch(error => { report.failure = error.stack;console.error(error);process.exitCode = 1; }).finally(async () => {
    await fs.mkdir(output,{ recursive:true });await fs.writeFile(path.join(output,'report.json'),JSON.stringify(report,null,2));await browser?.close();
});
